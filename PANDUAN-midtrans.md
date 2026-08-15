# Panduan Pembayaran Midtrans — MarkielDigital (QRIS Dinamis)

Sekarang tombol **QRIS** di halaman pembayaran benar-benar berfungsi: saat pembeli klik
**"Tampilkan QR Code"**, sistem membuat QRIS dinamis lewat Midtrans, lalu **otomatis
mendeteksi** saat pembayaran berhasil dan menampilkan layar "Pembayaran Berhasil".

> Transfer Bank & QRIS GoPay tetap manual (konfirmasi via WhatsApp) — tidak berubah.
> Topup otomatis IAK.id **belum** diaktifkan (menyusul); untuk sekarang Midtrans dulu.

## File terkait
- `pay.php` — backend Midtrans (buat QRIS, cek status, terima webhook). **Wajib diisi konfigurasi.**
- `index.html` + `script.js` — sudah tersambung ke `pay.php` (tidak perlu diubah).
- Folder `data/` akan dibuat otomatis oleh `pay.php` untuk menyimpan status order (jangan dihapus).

## Prasyarat
- Hosting mendukung **PHP + ekstensi cURL** (Rumahweb sudah mendukung).
- Akun Midtrans (https://midtrans.com). Untuk uji coba pakai **Sandbox** dulu.

---

## Langkah

### 1. Ambil kunci Midtrans
Login **Midtrans Dashboard** → **Settings → Access Keys**. Catat:
- **Server Key** dan **Client Key**.
- Ada dua lingkungan: **Sandbox** (uji coba) & **Production** (uang asli). Mulai dari Sandbox.

### 2. Isi konfigurasi di `pay.php`
Buka `pay.php`, ganti bagian berawalan `GANTI_`:

| Konstanta | Isi dengan |
|---|---|
| `MIDTRANS_SERVER_KEY` | Server Key dari langkah 1 |
| `MIDTRANS_CLIENT_KEY` | Client Key (untuk referensi) |
| `MIDTRANS_IS_PRODUCTION` | `false` saat Sandbox, `true` saat sudah live |
| `APP_URL` | domain situs digital Anda |

### 3. Upload
Upload `pay.php` (beserta `index.html`, `style.css`, `script.js`) ke folder yang sama di hosting.
Pastikan folder situs bisa ditulis (agar `data/` bisa dibuat otomatis). Cek cepat:
buka `https://DOMAIN-ANDA/pay.php?action=ping` → harus muncul `{"ok":true,...,"config_ready":true}`.

### 4. Atur URL Notifikasi (webhook) di Midtrans
Dashboard Midtrans → **Settings → Configuration** → isi **Payment Notification URL**:
```
https://DOMAIN-ANDA/pay.php?action=notification
```
Ini membuat Midtrans mengabari server Anda begitu pembayaran lunas (deteksi instan).
Catatan: walau webhook belum diatur, sistem tetap bisa mendeteksi lewat **polling** otomatis
(frontend menanyakan status tiap 5 detik), jadi pembayaran tetap terdeteksi.

### 5. Uji coba (Sandbox)
1. Buka situs → pilih produk → Checkout → isi Data Pemesan → **Lanjut ke Pembayaran**.
2. Di tab **QRIS**, klik **Tampilkan QR Code** → QR muncul + hitung mundur 15 menit.
3. Bayar QR memakai **Simulator**: buka
   `https://simulator.sandbox.midtrans.com/qris/index` → scan/masukkan sesuai instruksi,
   atau gunakan simulator QRIS di halaman tersebut untuk menandai "Paid".
4. Dalam beberapa detik layar berubah jadi **"Pembayaran Berhasil"** & keranjang dikosongkan.

### 6. Go Live (Production)
Setelah lancar di Sandbox:
1. Aktifkan akun Production Midtrans (butuh verifikasi usaha).
2. Ganti `MIDTRANS_SERVER_KEY`/`MIDTRANS_CLIENT_KEY` ke kunci **Production**.
3. Set `MIDTRANS_IS_PRODUCTION = true`.
4. Atur ulang Payment Notification URL di dashboard **Production**.

---

## Cara kerja singkat
- **Buat QR**: `pay.php?action=create` → memanggil Midtrans Core API `charge` (QRIS), total
  dihitung ulang di server (aman dari manipulasi), lalu balikkan URL gambar QR + `order_id`.
- **Deteksi bayar**: dua lapis —
  1. **Webhook** `pay.php?action=notification` (diverifikasi signature SHA-512), dan
  2. **Polling** `pay.php?action=status` yang juga menanyakan langsung ke Midtrans (fallback).
- **Format order_id**: `MKLDIG-YYYYMMDDHHMMSS-xxxxx`. Log tercatat di `midtrans_notifications.log`.

## Menyusul: topup otomatis IAK.id
Di `pay.php` ada fungsi `on_paid()` yang dijalankan saat pembayaran sukses. **Di sinilah**
nanti kita panggil API IAK.id (kode produk + nomor tujuan) agar pulsa/token/voucher terkirim
otomatis. Titiknya sudah ditandai `// TODO`. Kabari saya bila siap menyambungkan IAK.id.

## Kalau ada masalah
- **`config_ready:false`** → Server Key belum diisi di `pay.php`.
- **QR tak muncul / error** → cek Server Key benar & sesuai lingkungan (Sandbox vs Production),
  dan pastikan ekstensi cURL aktif.
- **Sudah bayar tapi tak berubah** → pastikan Notification URL benar; polling tetap mendeteksi
  dalam ±5 detik. Cek juga `midtrans_notifications.log`.
- **`data/` tak terbuat** → beri izin tulis pada folder situs (cPanel → File Manager → Permissions).

## Catatan teknis
- **`cart.php` (dari toko baju) TIDAK dipakai** di website digital ini. `cart.php` penuh logika
  ongkir/RajaOngkir, Google Sheets, Fonnte, CSV — tidak relevan untuk produk digital. Perannya
  digantikan `pay.php` yang jauh lebih ringan & khusus digital (tanpa ongkir). Keduanya memakai
  metode Midtrans yang sama (charge QRIS → cek status → webhook dengan verifikasi signature SHA-512),
  jadi konsisten dengan yang sudah berjalan di markiel-olshop.net.
- Setelan cURL di `pay.php` sengaja disamakan dengan `cart.php` produksi (mematikan verifikasi SSL,
  timeout, User-Agent) agar panggilan ke Midtrans tetap berhasil di shared hosting Rumahweb.
- Penyimpanan status order pakai **file JSON** di `data/` (bukan session seperti cart.php), sehingga
  status tetap sinkron antara webhook & polling walau prosesnya request terpisah.
