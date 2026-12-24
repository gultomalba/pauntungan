-- =====================================================================
-- pa(un)tungan — Pemeriksaan skema SEBELUM migrasi akses akun
-- =====================================================================
-- Semua kueri di file ini HANYA MEMBACA (select). Aman dijalankan
-- di Supabase SQL Editor. Jalankan satu per satu (atau blok per
-- blok), lalu simpan/kirim hasilnya sebelum menjalankan
-- supabase/migrations/20261222000000_account_access.sql.
--
-- Tujuannya memastikan keadaan database PRODUKSI ASLI (proyek
-- `pauntungan`, ref apzwsbozijccikeyidln) sesuai catatan skema
-- terverifikasi 22 Des 2026:
-- tabel dan kolom yang diasumsikan migrasi benar-benar ada, Vault
-- tersedia, dan tidak ada sisa eksperimen dengan nama yang bentrok
-- (group_access / access_grants / access_events / delivery_type).
--
-- Dump skema penuh (lebih baik, dari terminal yang punya Supabase
-- CLI dan akses proyek):
--   supabase db dump --schema public -f skema-public.sql
-- =====================================================================

-- 1. Tabel di skema public -------------------------------------------------
select table_name
from information_schema.tables
where table_schema = 'public'
order by table_name;

-- 2. Kolom tabel inti yang dipakai migrasi --------------------------------
--    Perhatikan: orders.group_id, orders.user_id, orders.status,
--    groups.product_id, products.period harus ada dengan nama persis.
select table_name, column_name, data_type, is_nullable, column_default
from information_schema.columns
where table_schema = 'public'
  and table_name in ('profiles', 'products', 'groups', 'orders')
order by table_name, ordinal_position;

-- 3. Apakah nama baru sudah terpakai sisa eksperimen? ----------------------
--    Hasil kosong = bersih. Bila ada baris, jangan jalankan migrasi
--    sebelum bentuk tabel/kolom itu diperiksa.
select table_name
from information_schema.tables
where table_schema = 'public'
  and table_name in ('group_access', 'access_grants', 'access_events');

select table_name, column_name
from information_schema.columns
where table_schema = 'public'
  and column_name in ('delivery_type');

-- 4. Fungsi RPC yang sudah ada ---------------------------------------------
--    is_admin() wajib ada (dipakai semua RPC admin baru).
select p.proname as function_name,
       pg_get_function_identity_arguments(p.oid) as arguments,
       p.prosecdef as security_definer
from pg_proc p
where p.pronamespace = 'public'::regnamespace
order by p.proname;

-- 5. Supabase Vault ---------------------------------------------------------
--    Butuh: ekstensi supabase_vault terpasang, skema vault ada,
--    dan fungsi vault.create_secret + view vault.decrypted_secrets
--    tersedia. Bila kosong, aktifkan Vault dari Dashboard dulu.
select extname, extversion
from pg_extension
where extname in ('supabase_vault', 'pgsodium', 'pgcrypto');

select nspname from pg_namespace where nspname = 'vault';

select proname, pg_get_function_identity_arguments(oid) as arguments
from pg_proc
where pronamespace = 'vault'::regnamespace
order by proname;

select table_name
from information_schema.views
where table_schema = 'vault';

-- 6. Policy RLS dan grant tabel inti ----------------------------------------
select tablename, policyname, cmd, roles
from pg_policies
where schemaname = 'public'
order by tablename, policyname;

select table_name, grantee, privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name in ('products', 'groups', 'orders', 'profiles')
order by table_name, grantee, privilege_type;

-- 7. Nilai data yang diasumsikan migrasi ------------------------------------
--    BELUM terverifikasi dari inspeksi skema: period diasumsikan
--    'bulan'/'tahun' dan status/stage pesanan mengikuti literal kode
--    aplikasi (pending/awaiting_verification/dp_paid/paid/cancelled/
--    refunded; dp/settlement). Blok ini yang membuktikannya.
--    Populer di skema asli ditandai is_popular dan/atau badge;
--    daftar slug Populer asli belum pernah diambil — blok ini juga
--    bahan pre-check draf klasifikasi.
select period, count(*) as jumlah from public.products group by period;
select status, stage, count(*) as jumlah from public.orders group by status, stage;
select count(*) filter (where is_popular) as is_popular,
       count(*) filter (where badge = 'Populer') as badge_populer,
       count(*) filter (where is_popular or badge = 'Populer') as gabungan
from public.products;
select slug, name, badge, is_popular, period, seats_per_group
from public.products
where is_popular or badge = 'Populer'
order by name;

-- 8. Bucket storage (konteks saja, tidak diubah migrasi ini) ----------------
select id, name, public from storage.buckets order by name;
