# Akses akun fase 1 — catatan skema produksi asli

Diperbarui 24 Desember 2026. Versi sebelumnya file ini (dan header
migrasi) keliru menggambarkan proyek Supabase lain; keterangan itu
sudah dibuang. Yang berlaku sekarang hanya skema produksi asli di
bawah, dari inspeksi hanya-baca 22 Desember 2026 malam di proyek
Supabase `pauntungan` (ref `apzwsbozijccikeyidln`, ap-southeast-1);
catatan lengkapnya di `SKEMA-PRODUKSI-2026-12-22.md` di luar repo.
Belum ada yang di-push dan database live belum diubah.

## Skema produksi asli terverifikasi (22 Des 2026)

- Tabel `public`: `group_batches`, `group_rows`, `groups`, `orders`,
  `products`, `profiles`. Belum ada `group_access` / `access_grants` /
  `access_events` / kolom `products.delivery_type` — ketiganya dibuat
  oleh migrasi fase 1.
- `groups`: `id, product_id, seats_total, seats_taken, status, created_at`.
- `orders`: `id, user_id, group_id, amount, unique_code, dp_percent,
  dp_amount, stage, paid_amount, status, proof_path, proof_uploaded_at,
  confirmed_at, confirmed_by, reject_reason, terms_accepted_at,
  expires_at, created_at`. **Tidak ada `product_id`** — produk dicari
  lewat `orders.group_id -> groups.product_id -> products`.
- `products`: `id, slug, name, description, price_per_seat, period,
  badge, is_active, seats_per_group, logo_url, is_popular, created_at`.
  Populer ditandai `is_popular` dan/atau `badge`.
- `profiles`: `id, full_name, whatsapp, role, created_at`.
  **Tidak ada kolom `email`** (email ada di `auth.users`); nomor
  WhatsApp pelanggan ada di `profiles.whatsapp`.
- Fungsi `public`: `cancel_order(p_order_id)`,
  `confirm_payment(p_order_id)`,
  `create_order(p_group_id, p_pay_mode, p_terms)`, `expire_orders()`,
  `handle_new_user()`, `is_admin()`, `pick_unique_code()`,
  `reject_payment(p_order_id, p_reason)`, `request_settlement(p_order_id)`,
  `set_row_batch(p_row_id, p_batch_id)`, `spawn_group(p_product_id)`,
  `submit_payment_proof(p_order_id, p_path)`.
- Ekstensi: `supabase_vault` 0.3.1 (skema `vault` ada), `pgcrypto` 1.3,
  `uuid-ossp`, `pg_stat_statements`, `plpgsql`.
- Bucket storage: `payment-proofs` (privat).
- RLS policy ada untuk semua tabel `public`.

## Kesesuaian kode fase 1 dengan skema asli

- RPC akses (`admin_set_group_access`, `admin_deliver_access`,
  `admin_revoke_access`, `get_my_access`, `get_my_access_status`,
  `admin_get_order_access`) hanya bergantung pada `is_admin()`,
  `auth.uid()`, Vault, dan kolom-kolom asli di atas; produk selalu
  dicari lewat grup.
- Panel admin membaca `profiles(full_name, whatsapp)` dan meneruskan
  nomor WhatsApp ke panel akses (tombol kabari pelanggan satu klik).
- `PaymentView` memanggil `submit_payment_proof(p_order_id, p_path)`;
  `AdminOrders` memanggil `confirm_payment` / `reject_payment` /
  `request_settlement`. Ketiganya ada di database asli.
- Katalog/detail produk membaca `price_per_seat`, `logo_url`,
  `is_popular`, `badge` — sesuai skema asli.

## Terverifikasi 24 Desember 2026 (cek hanya-baca dashboard)

- RPC bukti bayar yang asli adalah
  `submit_payment_proof(p_order_id, p_path)` — TIDAK ada
  `submit_proof`. `PaymentView` sudah dikembalikan ke nama ini.
- `confirm_payment` / `reject_payment` / `request_settlement` ada
  dan memakai status `pending` / `awaiting_verification` /
  `dp_paid` / `paid` / `cancelled` serta stage `dp` / `settlement`
  — cocok dengan kode aplikasi dan migrasi (`admin_deliver_access`
  dan `get_my_access` mensyaratkan status `paid`; pesanan `dp_paid`
  belum bisa membuka akses sampai lunas, sesuai desain fase 1).
- 34 pesanan lama memuat kombinasi status/stage warisan
  (cancelled/cancelled 14, confirmed/ongoing 5, confirmed/paid 1,
  pending/ongoing 7, pending/pending 7). Kode TIDAK disesuaikan ke
  nilai warisan itu; baris lama dibiarkan apa adanya.
- `products.period` semuanya `bulan` (999 produk).
- `profiles`: admin 1, user 3.
- Populer asli = tepat 38 produk, terverifikasi langsung lewat API
  produksi 24 Desember 2026 (`is_popular` dan `badge='Populer'`
  sepakat). Daftar 33 slug sebelumnya keliru dan sudah diganti
  seluruhnya di file klasifikasi. Klasifikasi 38 slug:
  16 `shared_account` / 10 `invite` / 12 `manual` PERLU DICEK
  (Adobe x5, LinkedIn x3, `audiobooks`, `cloudflare-pro`,
  `dropbox-plus`, `lemonaide`).

## Belum terverifikasi (jangan dianggap pasti)

- **Pola pengiriman 12 produk `manual`** bertanda PERLU DICEK di
  file klasifikasi belum dikonfirmasi ke pemasok/Gultom.
- **Tipe kolom `id`** diasumsikan `uuid` (inspeksi tidak mencatat tipe);
  `group_access.created_by` merujuk `profiles(id)`, jadi admin harus
  punya baris `profiles` (ada 1 admin terverifikasi).
- **API Vault** diperiksa statis saja terhadap supabase_vault 0.3.1:
  `vault.create_secret(text, text, text)` mengembalikan `uuid` dan
  view `vault.decrypted_secrets` punya kolom `id` +
  `decrypted_secret`. Nama secret dibuat unik per grup/panggilan.
  Belum pernah dijalankan terhadap database asli.

## Langkah manual tersisa (urutan, semua butuh persetujuan Gultom)

1. (Idealnya) dump skema penuh sebagai cadangan sebelum mengubah DB.
2. Cek nilai literal status/stage/period: SUDAH dilakukan 24 Des 2026 (hasil di atas).
3. Tinjau lalu jalankan `migrations/20261222000000_account_access.sql`
   di Supabase SQL Editor proyek produksi asli.
4. Jalankan pre-check di
   `migrations/20261222000100_klasifikasi_produk_populer.draft.sql`,
   sesuaikan klasifikasi dengan daftar Populer asli (terutama produk
   `manual` bertanda PERLU DICEK), lalu jalankan dan catat hitungan
   sebenarnya.
5. Uji satu pesanan ujung-ke-ujung: pesan → unggah bukti
   (`submit_payment_proof`) → admin konfirmasi (`confirm_payment`) → Kirim
   akses → pelanggan membuka Lihat akses; lalu jalur DP
   (`request_settlement` → lunas → kirim akses) dan uji cabut akses.
6. `npm run build`, lalu commit + push, dan verifikasi produksi
   (tampilan tidak berubah).
