<?php
/* ================================================================
 * pay.php — Backend Pembayaran Midtrans (QRIS dinamis) MarkielDigital
 * ----------------------------------------------------------------
 * Alur:
 *   1) Frontend POST ?action=create  -> buat transaksi QRIS di Midtrans
 *      -> balikkan URL gambar QR + order_id + masa berlaku.
 *   2) Frontend GET  ?action=status  -> cek status pembayaran
 *      (baca file lokal + polling langsung ke Midtrans sbg fallback).
 *   3) Midtrans POST ?action=notification -> webhook resmi Midtrans
 *      (verifikasi signature, catat status). Di sinilah nanti
 *      pemicu topup IAK.id ditambahkan setelah pembayaran sukses.
 *
 * Tanpa database — status order disimpan sebagai file JSON di folder
 * data/ (cocok untuk shared hosting Rumahweb).
 * ================================================================ */

/* ================================================================
 * ⚙️  KONFIGURASI — WAJIB DIISI
 * ================================================================ */

// Ambil dari dashboard Midtrans: Settings -> Access Keys
const MIDTRANS_SERVER_KEY   = 'GANTI_Server_Key_Midtrans';   // mis. Mid-server-xxxxxxxx (production) / SB-Mid-server-xxxx (sandbox)
const MIDTRANS_CLIENT_KEY   = 'GANTI_Client_Key_Midtrans';   // mis. Mid-client-xxxxxxxx (tidak wajib di server, untuk referensi)

// false = Sandbox (uji coba), true = Production (uang asli).
const MIDTRANS_IS_PRODUCTION = false;

// Awalan ID order (bebas).
const ORDER_PREFIX = 'MKLDIG';

// Masa berlaku QR (menit).
const QRIS_EXPIRY_MINUTES = 15;

// Alamat situs Anda (tanpa garis miring di akhir) — untuk referensi.
const APP_URL = 'https://GANTI-domain-digital-anda';

/* ================================================================
 * KONSTANTA TURUNAN
 * ================================================================ */
define('MT_BASE',   MIDTRANS_IS_PRODUCTION ? 'https://api.midtrans.com'      : 'https://api.sandbox.midtrans.com');
define('DATA_DIR',  __DIR__ . '/data');
define('ORDER_DIR', DATA_DIR . '/orders');
define('MT_LOG',    __DIR__ . '/midtrans_notifications.log');
const MAX_ITEMS = 50;

/* ================================================================
 * HELPER
 * ================================================================ */
function json_out($data, int $code = 200): void {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function ensure_dirs(): void {
    if (!is_dir(DATA_DIR))  @mkdir(DATA_DIR, 0755, true);
    if (!is_dir(ORDER_DIR)) @mkdir(ORDER_DIR, 0755, true);
    // Lindungi folder data dari akses publik.
    $ht = DATA_DIR . '/.htaccess';
    if (!file_exists($ht)) @file_put_contents($ht, "Require all denied\nDeny from all\n");
}

function order_path(string $orderId): string {
    // Hanya izinkan karakter aman untuk nama file.
    $safe = preg_replace('/[^A-Za-z0-9._-]/', '', $orderId);
    return ORDER_DIR . '/' . $safe . '.json';
}

function save_order(array $o): void {
    ensure_dirs();
    @file_put_contents(order_path($o['order_id']), json_encode($o, JSON_UNESCAPED_UNICODE));
}

function load_order(string $orderId): ?array {
    $p = order_path($orderId);
    if (!is_file($p)) return null;
    $j = json_decode((string)file_get_contents($p), true);
    return is_array($j) ? $j : null;
}

function mt_log(string $line): void {
    @file_put_contents(MT_LOG, '[' . date('Y-m-d H:i:s') . '] ' . $line . "\n", FILE_APPEND);
}

function body_json(): array {
    $raw = file_get_contents('php://input');
    $j = json_decode($raw, true);
    return is_array($j) ? $j : [];
}

// Panggil Midtrans Core API (Basic auth pakai Server Key).
function midtrans_call(string $method, string $path, ?array $payload = null): array {
    $ch = curl_init(MT_BASE . $path);
    $headers = [
        'Accept: application/json',
        'Content-Type: application/json',
        'Authorization: Basic ' . base64_encode(MIDTRANS_SERVER_KEY . ':'),
        'User-Agent: markiel-digital/1.0',
    ];
    $opts = [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CUSTOMREQUEST  => $method,
        CURLOPT_HTTPHEADER     => $headers,
        CURLOPT_TIMEOUT        => 30,
        CURLOPT_CONNECTTIMEOUT => 10,
        CURLOPT_FOLLOWLOCATION => true,
        // Sama seperti cart.php produksi: matikan verifikasi SSL agar panggilan ke
        // Midtrans tetap jalan di shared hosting (mis. Rumahweb) yang CA bundle-nya usang.
        CURLOPT_SSL_VERIFYPEER => false,
        CURLOPT_SSL_VERIFYHOST => false,
    ];
    if ($payload !== null) $opts[CURLOPT_POSTFIELDS] = json_encode($payload, JSON_UNESCAPED_UNICODE);
    curl_setopt_array($ch, $opts);
    $res  = curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $err  = curl_error($ch);
    curl_close($ch);
    if ($res === false) {
        mt_log('curl error (' . $path . '): ' . $err);
        return ['_http' => 0, '_error' => $err];
    }
    $data = json_decode($res, true);
    if (!is_array($data)) $data = [];
    $data['_http'] = $code;
    return $data;
}

// Samakan status Midtrans -> status internal sederhana.
function map_status(?string $trx, ?string $fraud = null): string {
    switch ($trx) {
        case 'capture':    return ($fraud === 'challenge') ? 'pending' : 'paid';
        case 'settlement': return 'paid';
        case 'pending':    return 'pending';
        case 'deny':
        case 'cancel':
        case 'failure':    return 'failed';
        case 'expire':     return 'expired';
        default:           return $trx ?: 'unknown';
    }
}

function config_ready(): bool {
    return strpos(MIDTRANS_SERVER_KEY, 'GANTI_') !== 0 && MIDTRANS_SERVER_KEY !== '';
}

/* ================================================================
 * ROUTER
 * ================================================================ */
$action = $_GET['action'] ?? '';
switch ($action) {
    case 'create':       act_create();       break;
    case 'status':       act_status();       break;
    case 'notification': act_notification();  break;
    case 'ping':         json_out(['ok' => true, 'production' => MIDTRANS_IS_PRODUCTION, 'config_ready' => config_ready()]); break;
    default:             json_out(['ok' => false, 'error' => 'Aksi tidak dikenal.'], 400);
}

/* ================================================================
 * 1) BUAT TRANSAKSI QRIS
 * ================================================================ */
function act_create(): void {
    if (!config_ready()) json_out(['ok' => false, 'error' => 'Server Key Midtrans belum diisi di pay.php.'], 500);

    $in    = body_json();
    $items = isset($in['items']) && is_array($in['items']) ? array_slice($in['items'], 0, MAX_ITEMS) : [];
    $name  = trim((string)($in['name'] ?? ''));
    $wa    = preg_replace('/\D+/', '', (string)($in['wa'] ?? ''));

    // Hitung total dari sisi server (jangan percaya total dari browser).
    $gross = 0;
    $itemDetails = [];
    foreach ($items as $it) {
        $price = (int)round((float)($it['price'] ?? 0));
        $qty   = max(1, (int)($it['qty'] ?? 1));
        $label = mb_substr(trim((string)($it['name'] ?? 'Produk')), 0, 60);
        if ($price <= 0) continue;
        $gross += $price * $qty;
        $itemDetails[] = ['id' => mb_substr((string)($it['id'] ?? 'ITM'), 0, 40), 'price' => $price, 'quantity' => $qty, 'name' => $label];
    }
    if ($gross <= 0) json_out(['ok' => false, 'error' => 'Keranjang kosong / total tidak valid.'], 422);

    $orderId = ORDER_PREFIX . '-' . date('YmdHis') . '-' . substr(bin2hex(random_bytes(3)), 0, 5);

    $payload = [
        'payment_type'        => 'qris',
        'transaction_details' => ['order_id' => $orderId, 'gross_amount' => $gross],
        'item_details'        => $itemDetails,
        'qris'                => ['acquirer' => 'gopay'],
        'custom_expiry'       => ['expiry_duration' => QRIS_EXPIRY_MINUTES, 'unit' => 'minute'],
    ];
    if ($name !== '') {
        $payload['customer_details'] = ['first_name' => mb_substr($name, 0, 60), 'phone' => $wa];
    }

    $res = midtrans_call('POST', '/v2/charge', $payload);

    // Cari URL gambar QR di actions[]; simpan juga qr_string sbg cadangan.
    $qrUrl = '';
    $qrString = (string)($res['qr_string'] ?? '');
    if (!empty($res['actions']) && is_array($res['actions'])) {
        foreach ($res['actions'] as $a) {
            if (($a['name'] ?? '') === 'generate-qr-code') { $qrUrl = $a['url'] ?? ''; break; }
        }
    }
    $statusCode = (string)($res['status_code'] ?? '');
    if ($qrUrl === '' || !in_array($statusCode, ['201', '200'], true)) {
        mt_log('create gagal order=' . $orderId . ' resp=' . json_encode($res));
        json_out(['ok' => false, 'error' => 'Gagal membuat QRIS. Cek Server Key & saldo Midtrans.', 'detail' => $res['status_message'] ?? ''], 502);
    }

    $order = [
        'order_id'   => $orderId,
        'gross'      => $gross,
        'status'     => 'pending',
        'qr_url'     => $qrUrl,
        'name'       => $name,
        'wa'         => $wa,
        'items'      => $itemDetails,
        'created_at' => time(),
        'expiry_at'  => time() + QRIS_EXPIRY_MINUTES * 60,
    ];
    save_order($order);
    mt_log('order=' . $orderId . ' status=pending payment=qris amount=' . number_format($gross, 2, '.', ''));

    json_out([
        'ok'              => true,
        'order_id'        => $orderId,
        'qr_url'          => $qrUrl,
        'qr_string'       => $qrString,
        'gross'           => $gross,
        'expiry_seconds'  => QRIS_EXPIRY_MINUTES * 60,
    ]);
}

/* ================================================================
 * 2) CEK STATUS (dipakai polling frontend)
 * ================================================================ */
function act_status(): void {
    $orderId = (string)($_GET['order_id'] ?? '');
    if ($orderId === '') json_out(['ok' => false, 'error' => 'order_id kosong.'], 422);

    $order = load_order($orderId);
    // Jika sudah final di lokal, langsung balikkan.
    if ($order && in_array($order['status'], ['paid', 'expired', 'failed'], true)) {
        json_out(['ok' => true, 'status' => $order['status'], 'order_id' => $orderId]);
    }

    // Polling fallback: tanya langsung ke Midtrans (berfungsi walau webhook belum jalan).
    $status = $order['status'] ?? 'pending';
    if (config_ready()) {
        $res = midtrans_call('GET', '/v2/' . rawurlencode($orderId) . '/status');
        if (!empty($res['transaction_status'])) {
            $status = map_status($res['transaction_status'], $res['fraud_status'] ?? null);
        } elseif ($order && time() > (int)$order['expiry_at']) {
            $status = 'expired';
        }
    }

    if ($order && $status !== $order['status']) {
        $order['status'] = $status;
        $order['updated_at'] = time();
        save_order($order);
        if ($status === 'paid') on_paid($order);
    }

    json_out(['ok' => true, 'status' => $status, 'order_id' => $orderId]);
}

/* ================================================================
 * 3) WEBHOOK NOTIFIKASI MIDTRANS
 * ================================================================ */
function act_notification(): void {
    $b = body_json();
    if (!$b) { echo 'no body'; return; }

    $orderId    = (string)($b['order_id'] ?? '');
    $statusCode = (string)($b['status_code'] ?? '');
    $gross      = (string)($b['gross_amount'] ?? '');
    $signature  = (string)($b['signature_key'] ?? '');
    $trx        = (string)($b['transaction_status'] ?? '');
    $fraud      = (string)($b['fraud_status'] ?? '');
    $payType    = (string)($b['payment_type'] ?? '');

    // Verifikasi signature: sha512(order_id + status_code + gross_amount + ServerKey)
    $expected = hash('sha512', $orderId . $statusCode . $gross . MIDTRANS_SERVER_KEY);
    if (!hash_equals($expected, $signature)) {
        mt_log('notif signature INVALID order=' . $orderId);
        http_response_code(403);
        echo 'invalid signature';
        return;
    }

    $status = map_status($trx, $fraud);
    mt_log('order=' . $orderId . ' status=' . $trx . ' payment=' . $payType . ' amount=' . $gross . ' fraud=' . $fraud);

    $order = load_order($orderId);
    if ($order) {
        $order['status'] = $status;
        $order['updated_at'] = time();
        save_order($order);
        if ($status === 'paid') on_paid($order);
    }
    echo 'ok';
}

/* ================================================================
 * DIPANGGIL SAAT PEMBAYARAN SUKSES
 * ----------------------------------------------------------------
 * >>> DI SINI nanti kita sambungkan TOPUP OTOMATIS via API IAK.id <<<
 * (kirim kode produk + nomor tujuan). Untuk sekarang cukup dicatat.
 * ================================================================ */
function on_paid(array $order): void {
    // Cegah proses ganda.
    if (!empty($order['fulfilled'])) return;
    $order['fulfilled'] = true;
    save_order($order);
    mt_log('PAID order=' . $order['order_id'] . ' amount=' . number_format((int)$order['gross'], 2, '.', '') . ' (siap diteruskan ke IAK.id — belum diaktifkan)');

    // TODO (tahap berikutnya): panggil API IAK.id untuk tiap item di $order['items'].
    // Contoh kerangka:
    // foreach ($order['items'] as $it) { iak_topup($it['id'], $order['target'][$it['id']] ?? ''); }
}
