<?php
// ================================================================
// chat.php — Backend Live Chat (Telegram mode-Topics + MySQL)
// Untuk: markiel-olshop.net
// ----------------------------------------------------------------
// Alur: Visitor isi form (nama + WA) -> dibuatkan satu "Topic" di
// grup Telegram Anda -> pesan visitor masuk ke topic itu -> Anda
// balas di topic -> webhook menerima balasan -> widget menampilkannya.
// ================================================================


// ================================================================
// ⚙️  KONFIGURASI — WAJIB DIISI
// ================================================================

// 1) Database MySQL (dari cPanel Rumahweb). Host hampir selalu 'localhost'.
const DB_HOST = 'localhost';
const DB_NAME = 'GANTI_nama_database';   // mis. marc5154_chatdigital
const DB_USER = 'GANTI_user_database';   // mis. marc5154_markieldig
const DB_PASS = 'GANTI_password_database';

// 2) Token bot dari @BotFather di Telegram.
const TG_BOT_TOKEN = 'GANTI_token_bot_dari_BotFather';

// 3) ID grup forum Telegram (untuk supergroup biasanya diawali -100).
//    Belum tahu? Lihat langkah "Mengambil ID grup" di PANDUAN-live-chat.md
// const TG_GROUP_ID = 'GANTI_-100xxxxxxxxxx';
const TG_GROUP_ID = 'GANTI_-100xxxxxxxxxx';

// 4) Kata sandi acak untuk verifikasi webhook (bebas, mis. 24+ karakter).
const TG_WEBHOOK_SECRET = 'GANTI_string_acak_panjang_min_24_karakter';

// 5) Kunci untuk melindungi endpoint setup (bebas, jangan disebar).
const SETUP_KEY = 'GANTI_kunci_setup_rahasia';

// 6) Alamat situs Anda (tanpa garis miring di akhir).
const APP_URL = 'https://GANTI-domain-digital-anda';  // domain website digital (tanpa / di akhir)

// 7) Batas panjang satu pesan.
const MAX_MSG_LEN = 1500;


// ================================================================
// HELPER
// ================================================================

function json_out($data, int $code = 200): void {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function db(): PDO {
    static $pdo = null;
    if ($pdo === null) {
        $dsn = 'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4';
        try {
            $pdo = new PDO($dsn, DB_USER, DB_PASS, [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            ]);
        } catch (Throwable $e) {
            error_log('chat.php DB error: ' . $e->getMessage());
            json_out(['ok' => false, 'error' => 'Koneksi database gagal.'], 500);
        }
        init_db($pdo);
    }
    return $pdo;
}

function init_db(PDO $pdo): void {
    $pdo->exec("CREATE TABLE IF NOT EXISTS chat_sessions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        token VARCHAR(64) NOT NULL UNIQUE,
        name VARCHAR(120) NOT NULL,
        wa VARCHAR(40) NOT NULL,
        thread_id BIGINT NULL,
        created_at INT NOT NULL,
        last_active INT NOT NULL,
        INDEX idx_thread (thread_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

    $pdo->exec("CREATE TABLE IF NOT EXISTS chat_messages (
        id INT AUTO_INCREMENT PRIMARY KEY,
        session_id INT NOT NULL,
        sender VARCHAR(10) NOT NULL,
        body TEXT NOT NULL,
        created_at INT NOT NULL,
        INDEX idx_sess (session_id, id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
}

// Panggil Telegram Bot API.
function tg(string $method, array $params = []) {
    $ch = curl_init('https://api.telegram.org/bot' . TG_BOT_TOKEN . '/' . $method);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => http_build_query($params),
        CURLOPT_TIMEOUT        => 15,
    ]);
    $res = curl_exec($ch);
    $err = curl_error($ch);
    curl_close($ch);
    if ($res === false) {
        error_log('chat.php tg curl error (' . $method . '): ' . $err);
        return null;
    }
    return json_decode($res, true);
}

// Normalisasi nomor WA ke format 628xxxx.
function normalize_wa(string $raw): string {
    $d = preg_replace('/\D+/', '', $raw);
    if ($d === '') return '';
    if (strpos($d, '0') === 0)        $d = '62' . substr($d, 1);
    elseif (strpos($d, '62') !== 0)   $d = '62' . $d;
    return $d;
}

// Ambil body permintaan (JSON atau form).
function body_input(): array {
    $raw = file_get_contents('php://input');
    $j = json_decode($raw, true);
    return is_array($j) ? $j : $_POST;
}

function session_by_token(string $token): ?array {
    if ($token === '') return null;
    $st = db()->prepare("SELECT * FROM chat_sessions WHERE token = ? LIMIT 1");
    $st->execute([$token]);
    $row = $st->fetch();
    return $row ?: null;
}

function require_setup(): void {
    if (($_GET['key'] ?? '') !== SETUP_KEY) {
        http_response_code(403);
        header('Content-Type: text/plain; charset=utf-8');
        echo "403 — kunci setup salah. Tambahkan &key=KUNCI_SETUP_ANDA pada URL.";
        exit;
    }
}


// ================================================================
// ROUTER
// ================================================================

$action = $_GET['action'] ?? '';

switch ($action) {
    case 'telegram_webhook': handle_webhook();  break;   // dipanggil Telegram
    case 'setup_webhook':    setup_webhook();   break;   // admin (pakai key)
    case 'delete_webhook':   delete_webhook();  break;   // admin (pakai key)
    case 'getid':            get_chat_id();     break;   // admin (pakai key)
    case 'start':            act_start();       break;   // widget
    case 'send':             act_send();        break;   // widget
    case 'history':          act_history();     break;   // widget
    case 'poll':             act_poll();        break;   // widget
    default:                 json_out(['ok' => false, 'error' => 'Aksi tidak dikenal.'], 400);
}


// ================================================================
// AKSI WIDGET
// ================================================================

function act_start(): void {
    $in   = body_input();
    $name = trim((string)($in['name'] ?? ''));
    $wa   = normalize_wa((string)($in['wa'] ?? ''));

    if ($name === '' || $wa === '' || strlen($wa) < 9) {
        json_out(['ok' => false, 'error' => 'Nama dan nomor WhatsApp wajib diisi dengan benar.'], 422);
    }
    $name = mb_substr(preg_replace('/[\x00-\x1F\x7F]/u', '', $name), 0, 120);

    $token = bin2hex(random_bytes(16));
    $now   = time();

    // Buat Topic baru di grup forum, beri nama "Nama · WA".
    $thread    = null;
    $topicName = mb_substr($name . ' · ' . $wa, 0, 120);
    $res = tg('createForumTopic', ['chat_id' => TG_GROUP_ID, 'name' => $topicName]);
    if (is_array($res) && !empty($res['ok'])) {
        $thread = $res['result']['message_thread_id'] ?? null;
    } else {
        error_log('chat.php createForumTopic gagal: ' . json_encode($res));
    }

    $st = db()->prepare("INSERT INTO chat_sessions (token, name, wa, thread_id, created_at, last_active)
                         VALUES (?, ?, ?, ?, ?, ?)");
    $st->execute([$token, $name, $wa, $thread, $now, $now]);

    if ($thread) {
        tg('sendMessage', [
            'chat_id'           => TG_GROUP_ID,
            'message_thread_id' => $thread,
            'text'              => "🟢 Visitor memulai chat\nNama: {$name}\nWA: {$wa}\n\nBalas di topik ini untuk menjawabnya.",
        ]);
    }

    json_out(['ok' => true, 'token' => $token]);
}

function act_send(): void {
    $in    = body_input();
    $token = (string)($in['token'] ?? '');
    $msg   = trim((string)($in['message'] ?? ''));

    if ($token === '' || $msg === '') {
        json_out(['ok' => false, 'error' => 'Pesan kosong.'], 422);
    }
    $msg  = mb_substr($msg, 0, MAX_MSG_LEN);
    $sess = session_by_token($token);
    if (!$sess) json_out(['ok' => false, 'error' => 'Sesi tidak ditemukan.'], 404);

    $now = time();
    $st = db()->prepare("INSERT INTO chat_messages (session_id, sender, body, created_at) VALUES (?, 'visitor', ?, ?)");
    $st->execute([$sess['id'], $msg, $now]);
    $id = (int)db()->lastInsertId();
    db()->prepare("UPDATE chat_sessions SET last_active = ? WHERE id = ?")->execute([$now, $sess['id']]);

    if (!empty($sess['thread_id'])) {
        tg('sendMessage', ['chat_id' => TG_GROUP_ID, 'message_thread_id' => $sess['thread_id'], 'text' => $msg]);
    } else {
        // Topik gagal dibuat — kirim ke General dengan penanda nama.
        tg('sendMessage', ['chat_id' => TG_GROUP_ID, 'text' => '[' . $sess['name'] . '] ' . $msg]);
    }

    json_out(['ok' => true, 'id' => $id]);
}

function act_history(): void {
    $sess = session_by_token((string)($_GET['token'] ?? ''));
    if (!$sess) json_out(['ok' => false, 'error' => 'Sesi tidak ditemukan.'], 404);

    $st = db()->prepare("SELECT id, sender, body, created_at FROM chat_messages WHERE session_id = ? ORDER BY id ASC");
    $st->execute([$sess['id']]);
    json_out(['ok' => true, 'messages' => $st->fetchAll()]);
}

function act_poll(): void {
    $sess  = session_by_token((string)($_GET['token'] ?? ''));
    if (!$sess) json_out(['ok' => false, 'error' => 'Sesi tidak ditemukan.'], 404);
    $after = (int)($_GET['after'] ?? 0);

    $st = db()->prepare("SELECT id, sender, body, created_at FROM chat_messages
                         WHERE session_id = ? AND sender = 'admin' AND id > ? ORDER BY id ASC");
    $st->execute([$sess['id'], $after]);
    db()->prepare("UPDATE chat_sessions SET last_active = ? WHERE id = ?")->execute([time(), $sess['id']]);
    json_out(['ok' => true, 'messages' => $st->fetchAll()]);
}


// ================================================================
// WEBHOOK — menerima balasan Anda dari Telegram
// ================================================================

function handle_webhook(): void {
    $secret = $_SERVER['HTTP_X_TELEGRAM_BOT_API_SECRET_TOKEN'] ?? '';
    if (!hash_equals(TG_WEBHOOK_SECRET, $secret)) {
        http_response_code(403);
        echo 'forbidden';
        return;
    }

    $upd = json_decode(file_get_contents('php://input'), true);
    $msg = $upd['message'] ?? null;
    if (!$msg) { echo 'ok'; return; }

    // Hanya dari grup yang benar.
    if ((string)($msg['chat']['id'] ?? '') !== (string)TG_GROUP_ID) { echo 'ok'; return; }
    // Abaikan pesan dari bot sendiri.
    if (!empty($msg['from']['is_bot'])) { echo 'ok'; return; }

    $text = trim((string)($msg['text'] ?? ''));
    if ($text === '')        { echo 'ok'; return; }   // bukan teks / pesan layanan
    if ($text[0] === '/')    { echo 'ok'; return; }   // perintah bot

    $thread = $msg['message_thread_id'] ?? null;
    if (!$thread) { echo 'ok'; return; }              // topik General -> abaikan

    $st = db()->prepare("SELECT id FROM chat_sessions WHERE thread_id = ? LIMIT 1");
    $st->execute([$thread]);
    $sess = $st->fetch();

    if (!$sess) {
        tg('sendMessage', ['chat_id' => TG_GROUP_ID, 'message_thread_id' => $thread,
            'text' => '⚠️ Topik ini tidak terhubung ke sesi chat aktif.']);
        echo 'ok';
        return;
    }

    db()->prepare("INSERT INTO chat_messages (session_id, sender, body, created_at) VALUES (?, 'admin', ?, ?)")
        ->execute([$sess['id'], $text, time()]);
    echo 'ok';
}


// ================================================================
// ENDPOINT SETUP (sekali pakai, dilindungi SETUP_KEY)
// ================================================================

function setup_webhook(): void {
    require_setup();
    $res = tg('setWebhook', [
        'url'             => APP_URL . '/chat.php?action=telegram_webhook',
        'secret_token'    => TG_WEBHOOK_SECRET,
        'allowed_updates' => json_encode(['message']),
    ]);
    header('Content-Type: text/plain; charset=utf-8');
    echo "Hasil setWebhook:\n\n" . print_r($res, true);
}

function delete_webhook(): void {
    require_setup();
    header('Content-Type: text/plain; charset=utf-8');
    echo "Hasil deleteWebhook:\n\n" . print_r(tg('deleteWebhook'), true);
}

// Bantu menemukan ID grup. JALANKAN SEBELUM setup_webhook
// (getUpdates tidak berfungsi jika webhook sudah aktif).
function get_chat_id(): void {
    require_setup();
    header('Content-Type: text/plain; charset=utf-8');
    $r = tg('getUpdates');
    $out = "Cari grup Anda di daftar berikut, lalu salin angka 'id'-nya\n";
    $out .= "(untuk supergroup forum biasanya diawali -100).\n\n";
    $seen = [];
    if (is_array($r) && !empty($r['result'])) {
        foreach ($r['result'] as $u) {
            $c = $u['message']['chat'] ?? ($u['my_chat_member']['chat'] ?? null);
            if ($c && empty($seen[$c['id']])) {
                $seen[$c['id']] = true;
                $label = $c['title'] ?? ($c['username'] ?? ($c['first_name'] ?? '-'));
                $out  .= "id: {$c['id']}  |  tipe: " . ($c['type'] ?? '?') . "  |  nama: {$label}\n";
            }
        }
    }
    if (!$seen) {
        $out .= "(Belum ada data. Kirim dulu satu pesan apa pun di dalam grup,\n";
        $out .= " lalu muat ulang halaman ini. Pastikan webhook BELUM diaktifkan —\n";
        $out .= " jika sudah, buka dulu ?action=delete_webhook&key=KUNCI_SETUP.)";
    }
    echo $out;
}
