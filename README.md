# Aurelia & Bima — Undangan Pernikahan Digital

Website undangan pernikahan **Aurelia Putri & Bima Pratama** (Sabtu, 19 September 2026 — Yogyakarta).
Tema **minimalist editorial** hitam-putih: foto full-bleed grayscale berselang-seling dengan section putih,
tipografi serif display raksasa (*Cormorant Garamond*) dengan aksen tulisan tangan (*Italianno*) dan label
kecil *Montserrat*. Dibangun dengan **HTML + CSS + vanilla JavaScript** tanpa build step dan tanpa dependensi.

## Cara menjalankan

Buka `index.html` langsung di browser, atau jalankan server statis:

```bash
python -m http.server 8080
# lalu buka http://localhost:8080/?to=Nama+Tamu
```

Parameter `?to=` mengisi nama tamu di hero dan formulir RSVP secara otomatis.

## Struktur

```
index.html                 Dokumen utama (11 bagian)
assets/css/style.css       Design tokens + seluruh style (desktop, tablet, mobile)
assets/js/app.js           Nama tamu, countdown, reveal, header, menu mobile, salin rekening, RSVP
assets/calendar/*.ics      Unduhan kalender untuk Akad & Resepsi (Google Calendar / Apple / Outlook)
assets/img/                Foto placeholder (ganti dengan foto asli klien)
```

## Urutan section

| # | Section | Isi |
|---|---|---|
| 1 | **Hero** (`#beranda`) | Foto full-bleed, monogram emboss `A & B`, nama besar `AURELIA / BIMA`, script *are getting married*, tanggal, nama tamu |
| 2 | **Countdown** (`#countdown`) | "Time left until the *wedding*" — hitung mundur real-time; setelah hari-H berubah jadi pesan terima kasih |
| 3 | **Save the Date** (`#save-the-date`) | Foto dark full-bleed, `SAVE / 19 / DATE` dengan angka outline |
| 4 | **The Couple** (`#mempelai`) | Foto hitam-putih, nama lengkap + gelar, keterangan orang tua |
| 5 | **Our Story** (`#kisah`) | Foto dark full-bleed + tiga paragraf narasi |
| 6 | **Wedding Day** (`#acara`) | Timeline zigzag 5 titik + 2 kartu acara (Akad & Resepsi) dengan tombol **Google Calendar** dan **Unduh .ics** |
| 7 | **Where to stay / Dress code / The Venue** (`#lokasi`) | 3 hotel rekomendasi, palet warna dress code, peta Google Maps interaktif |
| 8 | **Wedding gift** (`#kado`) | Rekening BCA & Mandiri dengan tombol salin |
| 9 | **RSVP** (`#rsvp`) | Formulir dengan garis bawah, validasi, pesan sukses, tersimpan di `localStorage` |
| 10 | **FAQ** (`#faq`) | 4 pertanyaan bernomor 01–04 |
| 11 | **Footer** (`#kontak`) | "We can't wait *to celebrate with you*" + tombol RSVP, Contact us, navigasi bawah |

## Fitur teknis

- Header transparan di atas hero → berubah solid (putih + blur) setelah melewati hero.
- Menu mobile full-screen (tombol `Menu` di kanan atas) + navigasi anchor di desktop.
- Animasi reveal on scroll (dimatikan otomatis untuk `prefers-reduced-motion`).
- Semua foto ditampilkan grayscale untuk menjaga palet hitam-putih; peta juga grayscale.
- Fokus keyboard terlihat; `scroll-margin-top` agar anchor tidak tertutup header.
- Salin rekening punya fallback (legacy `execCommand`, lalu teks dipilih otomatis) bila clipboard diblokir.
- Responsif 320px–1920px tanpa horizontal scroll.

## Kustomisasi

- **Teks & tanggal**: edit `index.html`.
- **Countdown**: konstanta `countdownTarget` di bagian atas `assets/js/app.js` (ISO 8601, WIB = `+07:00`).
- **Tautan Google Calendar**: format `YYYYMMDDTHHMMSSZ` (UTC → WIB dikurangi 7 jam); file `.ics` di `assets/calendar/` mengikuti format yang sama.
- **Palet dress code**: ubah `--sw` pada tiap `<li>` di section `#lokasi`.

## Catatan aset

Foto di `assets/img/template/` adalah placeholder dari template sebelumnya — ganti dengan foto Aurelia & Bima.
Rasio yang dipakai: hero/cover/closing/story landscape (full-bleed), foto mempelai 4:5, foto footer 16:9.

## Deploy

Salin seluruh folder ke hosting statis mana pun (GitHub Pages, Netlify, Vercel, cPanel, Nginx). Tidak ada proses build.
