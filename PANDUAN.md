# MarkielDigital — Panduan (Versi UI mengikuti markiel-olshop.net)

Website toko produk digital (pulsa, token PLN, voucher game, e-money, paket data, e-Meterai).
UI dibangun **mengikuti struktur & tampilan asli markiel-olshop.net** — hanya berbeda pada:
warna dasar (violet, bukan sky-blue/kuning), 6 tab produk, isi pop-up spesifikasi (nominal + nomor
tujuan menggantikan warna/ukuran), foto → tile brand, tanpa pagination, dan tanpa ongkir.

## Isi paket
- `index.html` — struktur (header, hero slider, 6 tab, modal cart/spec/about/data-pemesan/pembayaran)
- `style.css` — CSS asli markiel-olshop yang di-recolor (sky-blue→violet, kuning→oranye) + tambahan digital
- `script.js` — katalog produk digital + logika (tab, slider, dark mode, keranjang, spesifikasi, pembayaran)

## Kesamaan dengan markiel-olshop.net (dipertahankan)
Header (logo + menu + toggle mode gelap + ikon keranjang + hamburger), hero slider (slide + tombol
Putar Musik + visualizer + dots + panah + tagline), tab menyatu + floor bar, kartu produk (tombol
"Lihat Detil" embossed + "Beli Sekarang" hijau embossed), modal keranjang, modal spesifikasi, modal
Tentang Kami, modal pembayaran (QRIS / Transfer Bank / QRIS GoPay), footer, dark mode.

## Perbedaan (sesuai arahan)
1. **Warna dasar**: violet `#7c3aed` + aksen cyan (bukan sky-blue `#3498db` / kuning).
2. **6 tab**: Prepaid Mobile, PLN Token, Games, e-Money, Data Package, e-Meterai (scroll horizontal di HP).
3. **Pop-up Spesifikasi**: pilih **Nominal** (menggantikan warna/ukuran) + isi **Nomor Tujuan**
   (No. HP / ID PLN / User ID game + Zone/Server ID / email).
4. **Foto produk → tile brand** (ikon + nama; aman hak cipta, tanpa file gambar — bisa diganti logo asli).
5. **Tanpa pagination** — produk mengalir ke bawah di tiap tab.
6. **Tanpa ongkir/ekspedisi** (produk digital). Modal "Data Pengiriman" → **"Data Pemesan"** (nama + WA).

## Upload (Rumahweb / cPanel)
Upload `index.html`, `style.css`, `script.js` ke satu folder domain baru → langsung jalan (tanpa DB).

## Yang WAJIB disesuaikan
1. **Harga** → `script.js`, objek `CATALOG` (`p:` / `price:`). Ganti dengan Price List IAK.id + margin Anda.
2. **Nomor WhatsApp admin** → `script.js`: `const WA_NUMBER = '6281994970727';`
3. **Rekening bank** → `index.html`: bagian `id="bankList"`.
4. (Opsional) **backsound.mp3** di folder yang sama untuk fitur musik.
5. (Opsional) **Logo & QRIS GoPay**: ganti tile logo (kalau mau logo asli) & letakkan gambar QRIS GoPay Anda.

## Langkah berikutnya (backend — nanti)
Front-end ini sudah lengkap (tampilan + keranjang + alur checkout). Untuk transaksi otomatis sungguhan,
dua hal dikerjakan di server (PHP), sama seperti markiel-olshop.net:
1. **Midtrans** → QRIS dinamis + deteksi pembayaran (hook ada di panel QRIS & fungsi `fillPayment`).
2. **API IAK.id** → setelah bayar sukses, kirim topup (kode produk + nomor tujuan) agar produk masuk otomatis.

Kabari saya bila siap ke tahap backend — kita sambungkan API IAK.id + Midtrans-nya.
