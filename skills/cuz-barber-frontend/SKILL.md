---
name: "cuz-barber-frontend"
description: "Panduan membangun frontend website booking barbershop Cuz (Next.js, Tailwind, GSAP): desain, animasi, aturan anti AI slop, dan kontrak data dengan backend."
---

# Cuz Barber — Frontend

Cuz adalah website booking barbershop di Padang untuk pameran Technopreneurship UNP (15 Desember). Tim 3 orang: frontend (pemilik skill ini), backend (booking + Midtrans), AI (rekomendasi gaya rambut dari bentuk wajah). Pakai skill ini setiap kali menulis atau mengubah tampilan Cuz.

## Cara kerja

1. Baca `CONTEXT.md` di root repo dulu. Kalau ada yang tidak tertulis di sana atau di kode, TANYA, jangan menebak nama field, rute, atau tabel.
2. Kerjakan satu bagian per permintaan (misalnya "navbar", "hero", "tabel jadwal"). Jangan menulis ulang seluruh halaman.
3. Hanya ubah file milik frontend: `app/**`, `components/**`, `lib/**`, `data/mock/**`. Jangan ubah kode backend atau `_arsip-laravel/` tanpa izin.
4. Selama backend belum siap, pakai data palsu di `data/mock/*.json` dengan bentuk PERSIS sama dengan kontrak di bawah. Nilai `price` atau `duration_minutes` 0 berarti belum ada data: tampilkan `[HARGA]` / `[DURASI]` lewat `lib/format.js`.
5. Setelah selesai, jelaskan singkat apa yang diubah dan cara mengujinya di browser.

## Stack

- Next.js (App Router, JavaScript/JSX) + Tailwind CSS 4 (`@config` memuat `tailwind.config.js`). daisyUI 5 hanya untuk `components/staf/**`, kelasnya berawalan `d-`. Interaksi memakai state React; tambahkan `'use client'` hanya di komponen yang perlu.
- Backend terpisah. Semua panggilan API lewat `lib/api.js` (`NEXT_PUBLIC_API_URL`; kosong = backend palsu di `lib/mock/`). Jangan `fetch` langsung dari komponen.
- GSAP 3 dengan ScrollTrigger, SplitText, dan DrawSVG (gratis). Import dari `@/lib/gsap` (plugin didaftarkan di sana) dan pakai `useGSAP`, bukan CDN.
- Midtrans Snap untuk popup pembayaran (script Snap sandbox) lewat `lib/snap.js` dan `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY`. Server Key tidak boleh ada di frontend.
- Tidak ada framework UI lain di situs pelanggan. Tidak memakai template beli/bajakan.

## Identitas visual (jangan diganti tanpa diminta)

Warna (simpan sebagai token di `tailwind.config.js`):
- `ink` #121110 (latar utama), `ink-2` #1B1917 (latar kartu), `line` #2A2724, `line-2` #3A3631
- `cream` #EDE6DA (teks utama & panel terang), `mute` #B9B0A3, `dim` #8C8378
- `brass` #E3B36B (satu-satunya aksen di situs pelanggan; panel boleh memakai hijau, biru, merah untuk status)

Huruf (Google Fonts):
- Judul: Big Shoulders Display, Black/ExtraBold, HURUF BESAR, line-height 0.9
- Isi: Manrope Regular/Medium/Bold

Bentuk: sudut melengkung (kartu dan foto 14-40px, tombol pil), foto kecil berbingkai kuningan. Section, footer, dan panel admin/akun bersisi lurus (kartu panel 8px, kontrol 6px), garis tipis 1px sebagai pemisah, label kecil berhuruf besar dengan letter-spacing lebar (contoh "02 — JADWAL BOOKING"). Kesan: papan nama dan poster barbershop klasik.

## Aturan anti AI slop (wajib)

DILARANG:
- Gradien warna-warni (ungu-biru, pink-oranye), glassmorphism, glow neon.
- Kartu dengan garis tebal di sisi kiri, kartu bayangan besar berjajar tiga yang semuanya sama.
- Emoji sebagai ikon. Pakai SVG garis sederhana.
- Font default (Inter/Arial) untuk judul, ikon roket/bintang, kata "Elevate", "Unleash", "Seamless", "Revolutionize".
- Statistik, testimoni, atau ulasan karangan. Kalau datanya belum ada, tulis placeholder `[HARGA]`, `[ALAMAT]`, `[JAM BUKA]`.
- Foto stok orang tersenyum. Foto suasana dari Unsplash (bukan Unsplash+) boleh, simpan di `public/images` dan catat di `CREDITS.md`. Foto capster dan galeri tetap harus asli. Pakai foto asli barbershop; sementara pakai kotak placeholder bertuliskan isi foto yang dibutuhkan.
- Animasi di semua elemen. Animasi harus punya tujuan.

WAJIB:
- Teks dalam Bahasa Indonesia yang wajar dan singkat, ditulis seperti pemilik barbershop bicara.
- Mobile dulu (390px), lalu desktop (1440px). Tidak ada scroll horizontal, kecuali rel Galeri.
- Aksesibilitas: `<button>` dan `<a>` asli, `<label>` untuk input, kontras teks minimal 4.5:1, target sentuh minimal 44px, `aria-label` untuk tombol ikon.

## Struktur halaman

Landing `/`, Cek Gaya `/cek-gaya`, status `/booking/[code]`, cari kode `/booking`, login khusus admin `/masuk` (tidak ditautkan dari situs), panel demo `/admin`. Pelanggan dan capster tidak login; pelanggan memakai kode booking. Booking lewat modal di semua halaman (`bukaBooking()` dari `@/lib/booking`). Panel staf hanya jalan di mode simulasi; usulan kontraknya di `docs/USULAN-KONTRAK-STAF.md`.

Navbar: Home, Jadwal Booking (#jadwal), Tentang Kami (#about), Pricelist (#harga), Cek Gaya (#scan), Galeri (#galeri), Kontak Kami (#contact), tombol "Booking Sekarang".

1. Intro logo (sekali per kunjungan, lihat Animasi).
2. Hero: label "Barbershop · Padang", judul "Potong rapi, datang tepat waktu.", paragraf singkat, tombol Booking Sekarang + Cek gaya rambutmu, foto capster, badge "Slot kosong hari ini".
3. Marquee nama gaya (Fade · Crop · Undercut · Comma Hair · ...).
4. Cara Booking: 3 langkah bernomor besar.
5. Jadwal Booking: pilih hari (pill), tabel jam × capster (Kosong / Terisi / Dipilih). JANGAN tampilkan nama pelanggan. Panel ringkasan: layanan, capster, waktu, input Nama + No WhatsApp, total + biaya metode bayar, tombol "Lanjut ke Pembayaran". Di HP: grid jam + bar bayar menempel di bawah.
6. Tentang Kami: cerita singkat dari wawancara pemilik.
7. Pricelist: baris nama, deskripsi, durasi, harga.
8. Cek Gaya (AI): pilih foto contoh / unggah foto, persetujuan "foto tidak disimpan", tombol Cek Gaya, hasil = bentuk wajah + 3 gaya dengan alasan + tombol "Booking gaya ini" yang mengisi form jadwal.
9. Galeri: kartu bergaya poster (foto, nama gaya, "NO. 01 · [CAPSTER]").
10. Footer kuningan: "Sampai ketemu di kursi.", profil singkat, dan tautan. Kontak dan Google Maps adalah bagian akhir landing (`/#kontak`).

Halaman lain: Pembayaran berhasil (kode booking, ringkasan, tombol simpan/WA), Pembayaran gagal/kedaluwarsa.

## Animasi (GSAP)

Prinsip: halus, cepat (0.4–0.9 detik), ease `power3.out` / `expo.out`. Selalu hormati `prefers-reduced-motion` (matikan animasi, tampilkan langsung).

- Intro logo ±2 detik: dua bilah gunting berputar menutup (rotate ±38° → 0), tulisan CUZ terbuka dari kiri (clip-path), garis kuningan memanjang (scaleX atau DrawSVG), tagline muncul, lalu panel intro naik/fade ke landing. Ada tombol "Lewati". Simpan di sessionStorage (dibungkus try/catch) agar tidak diputar ulang.
- Hero: judul dipecah per baris dengan SplitText, tiap baris naik dari bawah bergantian (stagger 0.08).
- Judul section: kata naik dari balik garis saat digulir (sekali), paragraf dan gambar ikut muncul lewat `GerakGulir`.
- Marquee: bergerak pelan terus-menerus, melambat saat di-hover.
- Cara Booking: garis atas tiap langkah tergambar dari kiri saat masuk layar.
- Tabel jadwal: sel yang dipilih berubah dengan transisi warna singkat; ringkasan ter-update dengan angka yang berganti halus.
- Cek Gaya: saat menunggu hasil, garis pindai bergerak di atas foto; hasil muncul satu per satu.
- Galeri: kartu sedikit miring/terangkat saat hover, foto zoom pelan.
Jangan animasikan teks isi panjang, form, atau tombol bayar.

## Kontrak data (ikuti persis; ubah hanya lewat CONTEXT.md)

- `GET /api/services` → `[{id, name, description, duration_minutes, price}]`
- `GET /api/capsters` → `[{id, name, specialty, photo_url}]`
- `GET /api/slots?date=YYYY-MM-DD&capster_id=&service_id=` → `[{time:"10:00", available:true}]`
- `POST /api/bookings` body `{service_id, capster_id, date, time, customer_name, customer_phone}` → `{booking_code, snap_token, expires_at}`
- `GET /api/bookings/{booking_code}` → `{booking_code, status: pending|paid|expired|cancelled, service, capster, date, time, total}`
- `POST /api/recommendations` (multipart `photo` atau `sample_id`) → `{face_shape, styles:[{hairstyle_id, name, reason, photo_url}]}`

Status `paid` hanya dari webhook Midtrans di backend. Frontend tidak pernah menandai booking lunas sendiri; setelah Snap selesai, frontend memanggil `GET /api/bookings/{code}` untuk menampilkan status.

## Sebelum menyatakan selesai

- `npm run build` berhasil.
- Buka di browser ukuran 390px dan 1440px.
- Cek tidak ada teks Lorem ipsum, emoji, atau angka karangan.
- Cek animasi mati saat reduced motion aktif.
- Cek nama field sama persis dengan kontrak.