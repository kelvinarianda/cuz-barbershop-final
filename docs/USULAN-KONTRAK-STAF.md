# Usulan kontrak staf (belum disepakati)

Dipakai sebagai bahan diskusi dengan backend. `/admin` baru jalan di mode simulasi dan tertutup kalau `NEXT_PUBLIC_API_URL` diisi.

## Login

Login, sesi, dan hak akses wajib dicek backend di setiap endpoint. Admin melihat semua data. Tidak ada login capster. Pelanggan tidak login, cukup kode booking, jadi kodenya wajib acak dan panjang.

- `POST /api/staff/login` → sesi (cookie httpOnly)
- `GET /api/staff/me` → `{id, name, role: admin}`

## Booking dan jadwal

- `GET /api/staff/bookings?date=` → `[{booking_code, status, done, service_id, capster_id, date, time, customer_name, customer_phone}]`
- `PATCH /api/staff/bookings/{booking_code}` body `{done}` atau `{status: cancelled}`. Status `paid` tetap hanya dari webhook Midtrans.
- `GET` / `PUT /api/staff/closures?capster_id=&date=` → `{day_off, closed_times: ["10:00"]}`

## Data master (admin)

- `POST` / `PATCH` / `DELETE /api/staff/services`
- `POST` / `PATCH` / `DELETE /api/staff/capsters`

## Pelanggan langsung dan WhatsApp

- `POST /api/staff/bookings`: booking dari admin. Pembayaran tunai perlu status sendiri dari backend, bukan `paid` milik Midtrans.
- Setelah webhook `paid`: backend mengirim WA konfirmasi ke pelanggan dan capster. Pengingat dikirim sebelum jamnya. API key WA hanya di backend.

## Idempotency

`POST /api/bookings` dikirim dengan header `Idempotency-Key`. Backend menyimpan kunci itu (unik) beserta jawabannya, dan mengembalikan jawaban yang sama kalau kuncinya diulang. CORS harus mengizinkan header ini. Webhook Midtrans juga harus aman diproses berulang.

## Tambahan pada kontrak yang sudah ada

- `POST /api/bookings`: `hairstyle_id` (opsional) supaya gaya dari Cek Gaya sampai ke capster
- `GET /api/capsters`: `instagram`
- `GET /api/bookings/{code}`: `expires_at` dan `snap_token` (hanya saat pending)
- Kode booking harus acak dan panjang, karena `GET /api/bookings/{code}` bisa dibuka siapa saja
- Endpoint galeri, daftar foto contoh, total slot kosong hari ini, dan biaya metode bayar
