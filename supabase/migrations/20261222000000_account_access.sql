-- =====================================================================
-- pa(un)tungan — Pengiriman akses akun, fase 1
-- =====================================================================
-- DISESUAIKAN KE SKEMA PRODUKSI ASLI (inspeksi hanya-baca 22 Desember
-- 2026 malam, proyek Supabase `pauntungan` ref apzwsbozijccikeyidln,
-- ap-southeast-1; catatan: SKEMA-PRODUKSI-2026-12-22.md di luar repo).
-- PERINGATAN: versi awal file ini sempat disesuaikan ke proyek
-- Supabase LAIN yang salah; keterangan lama itu sudah dibuang.
-- Skema asli yang dipakai file ini:
--   * Tabel public: group_batches, group_rows, groups, orders,
--     products, profiles. Belum ada group_access/access_grants/
--     access_events/delivery_type (dibuat oleh migrasi ini).
--   * orders TIDAK punya product_id; produk dicari lewat
--     orders.group_id -> groups.product_id -> products (sudah begitu
--     di semua RPC di bawah).
--   * products: id, slug, name, description, price_per_seat, period,
--     badge, is_active, seats_per_group, logo_url, is_popular,
--     created_at. Populer ditandai is_popular dan/atau badge.
--   * profiles: id, full_name, whatsapp, role, created_at.
--     TIDAK ada kolom email (email ada di auth.users).
--   * orders: id, user_id, group_id, amount, unique_code,
--     dp_percent, dp_amount, stage, paid_amount, status, proof_path,
--     proof_uploaded_at, confirmed_at, confirmed_by, reject_reason,
--     terms_accepted_at, expires_at, created_at.
--   * Fungsi yang sudah ada: cancel_order, confirm_payment,
--     create_order(p_group_id, p_pay_mode, p_terms), expire_orders,
--     handle_new_user, is_admin, pick_unique_code,
--     reject_payment(p_order_id, p_reason), request_settlement,
--     set_row_batch, spawn_group, submit_payment_proof(p_order_id, p_path).
--     Migrasi ini hanya bergantung pada is_admin() tanpa argumen.
--   * Vault terpasang: supabase_vault 0.3.1 (vault.create_secret,
--     vault.decrypted_secrets); pgcrypto 1.3. Bucket payment-proofs
--     privat (tidak disentuh migrasi ini).
--
-- TERVERIFIKASI 24 Desember 2026 (cek hanya-baca dashboard):
--   * confirm_payment/reject_payment/request_settlement memakai
--     status pending/awaiting_verification/dp_paid/paid/cancelled
--     dan stage dp/settlement — cocok dengan file ini ('paid'
--     syarat membuka akses; dp_paid belum bisa) dan kode aplikasi.
--   * RPC bukti bayar asli: submit_payment_proof (bukan submit_proof).
--   * products.period semuanya 'bulan' (999); cabang 'tahun' di
--     file ini hanya jaga-jaga.
--   * 34 pesanan lama berstatus warisan (confirmed/ongoing dll.)
--     dibiarkan; tidak memengaruhi RPC di file ini.
-- BELUM TERVERIFIKASI dari database (jangan dianggap pasti):
--   * Tipe kolom id diasumsikan uuid (orders/groups/profiles),
--     mengikuti auth.uid() dan pola RPC yang ada; inspeksi skema
--     tidak mencatat tipe kolom.
--   * group_access.created_by merujuk profiles(id): admin yang
--     menyimpan akses harus punya baris profiles.
--
-- CARA PAKAI (WAJIB dibaca):
--   1. Inspeksi skema sudah dijalankan 22 Des 2026 (hasil di atas).
--      Idealnya buat juga dump skema penuh sebelum mengubah database.
--   2. Tinjau file ini. File ini TIDAK dijalankan otomatis oleh
--      aplikasi; jalankan manual di Supabase SQL Editor seperti
--      pola proyek ini selama ini.
--   3. Baru setelah SQL ini berhasil, deploy kode UI-nya. Urutan
--      terbalik membuat halaman akses menampilkan pesan
--      "sedang disiapkan"/gagal memuat sampai SQL terpasang.
--   4. Klasifikasi produk Populer ada di file terpisah:
--      20261222000100_klasifikasi_produk_populer.draft.sql
--      (draf, tinjau dulu sebelum dijalankan).
--
-- Isi: kolom products.delivery_type, tabel group_access /
-- access_grants / access_events, dan RPC admin_set_group_access,
-- admin_deliver_access, admin_revoke_access, get_my_access,
-- get_my_access_status, admin_get_order_access.
--
-- Prinsip keamanan (mengikuti pola logika uang yang sudah ada):
--   * Kredensial TIDAK disimpan sebagai teks biasa. Isi rahasia
--     (email, kata sandi, PIN, tautan aktivasi) disimpan sebagai
--     satu dokumen JSON terenkripsi di Supabase Vault.
--   * Tabel akses tidak memberi GRANT select ke anon/authenticated
--     dan RLS menyala tanpa policy, jadi klien tidak bisa membaca
--     tabel ini langsung. Satu-satunya jalan adalah RPC
--     security definer di bawah, yang memeriksa peran admin atau
--     kepemilikan pesanan.
--   * Status pembayaran (orders.status) tidak diubah sama sekali.
--     Akses hanya bisa dibuka pelanggan bila statusnya 'paid'
--     (literal dari kode aplikasi; lihat catatan BELUM TERVERIFIKASI).
--   * Masa berlaku akses dihitung sejak akses dikirim ke pelanggan
--     (keputusan sementara fase 1) + periode produk (bulan/tahun).
--     Perpanjangan = pesanan baru; tidak ada RPC perpanjang di
--     fase 1.
--
-- File ini sebisa mungkin aman dijalankan ulang (idempotent):
-- kolom/tabel memakai "if not exists", fungsi memakai
-- "create or replace". Tetap tinjau hasil pemeriksaan skema dulu,
-- terutama bila ternyata sudah ada tabel/kolom sisa eksperimen
-- dengan nama yang sama tetapi bentuk berbeda.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 0. Supabase Vault — terverifikasi terpasang 22 Des 2026
--    (supabase_vault 0.3.1). Blok ini hanya MEMERIKSA, tidak membuat
--    ekstensi: bila Vault ternyata tidak ada, migrasi berhenti
--    sebelum mengubah apa pun; aktifkan Vault dari Dashboard lalu
--    jalankan ulang.
-- ---------------------------------------------------------------------
do $$
begin
  if to_regprocedure('vault.create_secret(text,text,text,uuid)') is null
     or to_regclass('vault.decrypted_secrets') is null then
    raise exception 'Supabase Vault belum tersedia. Aktifkan Vault dari Dashboard dulu.';
  end if;
end $$;

-- ---------------------------------------------------------------------
-- 1. Jenis pengiriman per produk
--    shared_account   : email + kata sandi akun bersama (+ profil/PIN)
--    invite           : undangan dikirim ke email pelanggan sendiri
--    activation_link  : tautan/kode aktivasi sekali pakai
--    manual           : instruksi teks bebas dari admin (bawaan)
-- ---------------------------------------------------------------------
alter table public.products
  add column if not exists delivery_type text not null default 'manual';

-- Tambahkan constraint hanya bila belum ada (agar aman dijalankan ulang).
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'products_delivery_type_check'
      and conrelid = 'public.products'::regclass
  ) then
    alter table public.products
      add constraint products_delivery_type_check
      check (delivery_type in ('shared_account', 'invite', 'activation_link', 'manual'));
  end if;
end $$;

-- ---------------------------------------------------------------------
-- 2. group_access — akses yang melekat pada satu grup kursi.
--    Satu grup = satu akun bersama, jadi mengganti akun bermasalah
--    cukup dilakukan sekali di level grup dan semua anggota grup
--    otomatis melihat kredensial baru (grant mereka dialihkan di
--    admin_set_group_access).
--    secret_id menunjuk vault.secrets.id; null bila tidak ada
--    rahasia (mis. invite/manual murni instruksi).
--    instructions hanya untuk teks NON-rahasia.
-- ---------------------------------------------------------------------
create table if not exists public.group_access (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups (id),
  delivery_type text not null
    check (delivery_type in ('shared_account', 'invite', 'activation_link', 'manual')),
  secret_id uuid,
  instructions text,
  status text not null default 'active'
    check (status in ('active', 'replaced', 'revoked')),
  valid_from timestamptz not null default now(),
  valid_until timestamptz,
  replaced_by_id uuid references public.group_access (id),
  created_by uuid not null references public.profiles (id),
  created_at timestamptz not null default now()
);

-- Paling banyak satu akses aktif per grup.
create unique index if not exists group_access_one_active
  on public.group_access (group_id) where status = 'active';
create index if not exists group_access_group_id_idx
  on public.group_access (group_id);

-- ---------------------------------------------------------------------
-- 3. access_grants — pemberian akses ke satu pesanan.
--    Satu pesanan paling banyak satu grant; pengiriman ulang
--    (setelah dicabut/kedaluwarsa, atau koreksi admin) memperbarui
--    baris yang sama dan tercatat di access_events.
-- ---------------------------------------------------------------------
create table if not exists public.access_grants (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders (id),
  group_access_id uuid not null references public.group_access (id),
  delivered_at timestamptz not null default now(),
  expires_at timestamptz not null,
  revoked_at timestamptz,
  revoke_reason text,
  first_viewed_at timestamptz,
  last_viewed_at timestamptz,
  view_count int not null default 0
);

create index if not exists access_grants_group_access_id_idx
  on public.access_grants (group_access_id);

-- ---------------------------------------------------------------------
-- 4. access_events — jurnal audit (append-only lewat RPC).
--    event: delivered | viewed | replaced | revoked
-- ---------------------------------------------------------------------
create table if not exists public.access_events (
  id uuid primary key default gen_random_uuid(),
  grant_id uuid not null references public.access_grants (id),
  event text not null
    check (event in ('delivered', 'viewed', 'replaced', 'revoked')),
  actor uuid,
  detail text,
  created_at timestamptz not null default now()
);

create index if not exists access_events_grant_id_idx
  on public.access_events (grant_id, created_at);

-- ---------------------------------------------------------------------
-- 5. Kunci tabel dari klien.
--    RLS menyala TANPA policy dan tanpa GRANT ke anon/authenticated:
--    akses langsung dari browser ditolak. RPC security definer di
--    bawah berjalan sebagai pemilik fungsi sehingga tetap bisa
--    membaca/menulis. service_role diberi akses penuh untuk
--    keperluan pemeliharaan dari sisi server/dashboard.
-- ---------------------------------------------------------------------
alter table public.group_access enable row level security;
alter table public.access_grants enable row level security;
alter table public.access_events enable row level security;

revoke all on public.group_access from anon, authenticated;
revoke all on public.access_grants from anon, authenticated;
revoke all on public.access_events from anon, authenticated;
grant all on public.group_access to service_role;
grant all on public.access_grants to service_role;
grant all on public.access_events to service_role;

-- =====================================================================
-- RPC
-- Semua security definer + search_path tetap, mengikuti pola fungsi
-- yang sudah ada (create_order, confirm_payment, dst). Pesan error
-- berbahasa Indonesia karena ditampilkan apa adanya di UI.
-- =====================================================================

-- ---------------------------------------------------------------------
-- admin_set_group_access: admin menyimpan/mengganti akses satu grup.
--   p_secret: JSON rahasia, mis.
--     {"email":"...","password":"...","profile_name":"...","pin":"..."}
--     {"invite_email":"...","invited_at":"2026-12-22"}
--     {"activation_link":"..."} / {"activation_code":"..."}
--   Boleh null/kosong untuk invite/manual yang murni instruksi.
-- Akses aktif lama ditandai 'replaced', grant pelanggan yang belum
-- dicabut dialihkan ke akses baru, dan rahasia lama di Vault TIDAK
-- dihapus (untuk jejak/rollback; kata sandi lama diasumsikan sudah
-- diganti di penyedia). Bila ingin menghapusnya, lakukan manual:
--   delete from vault.secrets where id = '<secret_id lama>';
-- ---------------------------------------------------------------------
create or replace function public.admin_set_group_access(
  p_group_id uuid,
  p_delivery_type text,
  p_secret jsonb,
  p_instructions text,
  p_valid_until timestamptz
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_new_id uuid;
  v_secret_id uuid;
  v_old_ids uuid[];
begin
  if not public.is_admin() then
    raise exception 'Hanya admin yang bisa mengatur akses.';
  end if;
  if p_delivery_type not in ('shared_account', 'invite', 'activation_link', 'manual') then
    raise exception 'Jenis pengiriman tidak dikenal.';
  end if;
  if not exists (select 1 from public.groups where id = p_group_id) then
    raise exception 'Grup tidak ditemukan.';
  end if;
  if p_delivery_type = 'shared_account'
     and (p_secret is null
          or coalesce(p_secret ->> 'email', '') = ''
          or coalesce(p_secret ->> 'password', '') = '') then
    raise exception 'Akun bersama wajib diisi email dan kata sandi.';
  end if;
  if p_delivery_type = 'activation_link'
     and coalesce(p_secret ->> 'activation_link', '') = ''
     and coalesce(p_secret ->> 'activation_code', '') = '' then
    raise exception 'Isi tautan atau kode aktivasi.';
  end if;
  if p_delivery_type = 'manual' and coalesce(trim(p_instructions), '') = '' then
    raise exception 'Instruksi manual wajib diisi.';
  end if;

  -- Simpan rahasia ke Vault (terenkripsi), bila ada isinya.
  if p_secret is not null and p_secret <> '{}'::jsonb then
    v_secret_id := vault.create_secret(
      p_secret::text,
      'group_access:' || p_group_id::text || ':' || gen_random_uuid()::text,
      'Akses akun pa(un)tungan untuk grup ' || p_group_id::text
    );
  end if;

  -- Kumpulkan akses aktif lama untuk dialihkan setelah baris baru ada.
  select coalesce(array_agg(id), '{}') into v_old_ids
  from public.group_access
  where group_id = p_group_id and status = 'active';

  update public.group_access
  set status = 'replaced'
  where group_id = p_group_id and status = 'active';

  insert into public.group_access
    (group_id, delivery_type, secret_id, instructions, valid_until, created_by)
  values
    (p_group_id, p_delivery_type, v_secret_id,
     nullif(trim(coalesce(p_instructions, '')), ''), p_valid_until, auth.uid())
  returning id into v_new_id;

  update public.group_access
  set replaced_by_id = v_new_id
  where id = any (v_old_ids);

  -- Alihkan grant yang masih berlaku ke akses baru + catat jurnalnya.
  with moved as (
    update public.access_grants
    set group_access_id = v_new_id
    where group_access_id = any (v_old_ids) and revoked_at is null
    returning id
  )
  insert into public.access_events (grant_id, event, actor, detail)
  select id, 'replaced', auth.uid(), 'Akses grup diganti admin.' from moved;

  return v_new_id;
end;
$$;

-- ---------------------------------------------------------------------
-- admin_deliver_access: admin mengirim akses grup ke satu pesanan.
-- Syarat: pesanan sudah 'paid' dan grupnya punya akses aktif.
-- Untuk pesanan DP, admin cukup "menyiapkan" akses grup lebih dulu
-- (admin_set_group_access); grant dibuat setelah lunas agar masa
-- berlaku dihitung sejak benar-benar dikirim dan tidak ada akses
-- yang bisa dibuka sebelum lunas.
-- Aman dipanggil ulang: grant aktif yang belum kedaluwarsa
-- dikembalikan apa adanya.
-- ---------------------------------------------------------------------
create or replace function public.admin_deliver_access(p_order_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_access public.group_access%rowtype;
  v_period text;
  v_grant public.access_grants%rowtype;
  v_expires timestamptz;
begin
  if not public.is_admin() then
    raise exception 'Hanya admin yang bisa mengirim akses.';
  end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'Pesanan tidak ditemukan.';
  end if;
  if v_order.status <> 'paid' then
    raise exception 'Akses hanya bisa dikirim setelah pembayaran lunas terkonfirmasi.';
  end if;

  select * into v_access
  from public.group_access
  where group_id = v_order.group_id and status = 'active';
  if not found then
    raise exception 'Grup pesanan ini belum punya akses. Siapkan akses grup dulu.';
  end if;
  if v_access.valid_until is not null and v_access.valid_until <= now() then
    raise exception 'Masa berlaku akun grup ini sudah lewat. Perbarui akses grup dulu.';
  end if;

  select * into v_grant from public.access_grants where order_id = p_order_id;
  if found and v_grant.revoked_at is null and v_grant.expires_at > now() then
    return jsonb_build_object(
      'grant_id', v_grant.id,
      'delivered_at', v_grant.delivered_at,
      'expires_at', v_grant.expires_at,
      'already_delivered', true
    );
  end if;

  select p.period into v_period
  from public.groups g
  join public.products p on p.id = g.product_id
  where g.id = v_order.group_id;

  v_expires := now() + case when v_period = 'tahun'
                            then interval '1 year'
                            else interval '1 month' end;

  insert into public.access_grants (order_id, group_access_id, delivered_at, expires_at)
  values (p_order_id, v_access.id, now(), v_expires)
  on conflict (order_id) do update
    set group_access_id = excluded.group_access_id,
        delivered_at = excluded.delivered_at,
        expires_at = excluded.expires_at,
        revoked_at = null,
        revoke_reason = null
  returning * into v_grant;

  insert into public.access_events (grant_id, event, actor)
  values (v_grant.id, 'delivered', auth.uid());

  return jsonb_build_object(
    'grant_id', v_grant.id,
    'delivered_at', v_grant.delivered_at,
    'expires_at', v_grant.expires_at,
    'already_delivered', false
  );
end;
$$;

-- ---------------------------------------------------------------------
-- admin_revoke_access: admin mencabut akses satu pesanan (alasan
-- tercatat dan ditampilkan ke pelanggan). Tidak mengganggu
-- pelanggan lain di grup yang sama.
-- ---------------------------------------------------------------------
create or replace function public.admin_revoke_access(p_order_id uuid, p_reason text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_grant public.access_grants%rowtype;
begin
  if not public.is_admin() then
    raise exception 'Hanya admin yang bisa mencabut akses.';
  end if;
  if coalesce(trim(p_reason), '') = '' then
    raise exception 'Alasan pencabutan wajib diisi.';
  end if;

  update public.access_grants
  set revoked_at = now(), revoke_reason = trim(p_reason)
  where order_id = p_order_id and revoked_at is null
  returning * into v_grant;
  if not found then
    raise exception 'Pesanan ini tidak punya akses aktif untuk dicabut.';
  end if;

  insert into public.access_events (grant_id, event, actor, detail)
  values (v_grant.id, 'revoked', auth.uid(), trim(p_reason));
end;
$$;

-- ---------------------------------------------------------------------
-- get_my_access: pelanggan membuka aksesnya sendiri.
-- Pemeriksaan berlapis: pemilik pesanan, status paid, grant ada,
-- tidak dicabut, belum kedaluwarsa. Rahasia dibuka dari Vault hanya
-- di dalam fungsi ini, dan setiap pembukaan tercatat.
-- ---------------------------------------------------------------------
create or replace function public.get_my_access(p_order_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_grant public.access_grants%rowtype;
  v_access public.group_access%rowtype;
  v_secret text;
  v_product_name text;
begin
  if auth.uid() is null then
    raise exception 'Silakan masuk dulu.';
  end if;

  select * into v_order from public.orders where id = p_order_id;
  if not found or v_order.user_id <> auth.uid() then
    -- Sengaja sama untuk "tidak ada" dan "bukan milikmu".
    raise exception 'Pesanan tidak ditemukan.';
  end if;
  if v_order.status <> 'paid' then
    raise exception 'Akses tersedia setelah pembayaran lunas terkonfirmasi.';
  end if;

  select * into v_grant from public.access_grants where order_id = p_order_id;
  if not found then
    raise exception 'Akses sedang disiapkan. Kami kabari lewat WhatsApp begitu siap.';
  end if;
  if v_grant.revoked_at is not null then
    raise exception 'Akses pesanan ini sudah dicabut. Alasan: % Hubungi admin lewat WhatsApp bila perlu penjelasan.',
      coalesce(v_grant.revoke_reason, '-');
  end if;
  if v_grant.expires_at <= now() then
    raise exception 'Masa berlaku akses sudah berakhir. Silakan pesan lagi untuk memperpanjang.';
  end if;

  select * into v_access from public.group_access where id = v_grant.group_access_id;
  if not found or v_access.status <> 'active' then
    raise exception 'Akses sedang disiapkan. Kami kabari lewat WhatsApp begitu siap.';
  end if;

  if v_access.secret_id is not null then
    select decrypted_secret into v_secret
    from vault.decrypted_secrets
    where id = v_access.secret_id;
  end if;

  select p.name into v_product_name
  from public.groups g
  join public.products p on p.id = g.product_id
  where g.id = v_order.group_id;

  update public.access_grants
  set first_viewed_at = coalesce(first_viewed_at, now()),
      last_viewed_at = now(),
      view_count = view_count + 1
  where id = v_grant.id;

  insert into public.access_events (grant_id, event, actor)
  values (v_grant.id, 'viewed', auth.uid());

  return jsonb_build_object(
    'delivery_type', v_access.delivery_type,
    'secret', case when v_secret is null then null else v_secret::jsonb end,
    'instructions', v_access.instructions,
    'delivered_at', v_grant.delivered_at,
    'expires_at', v_grant.expires_at,
    'product_name', v_product_name
  );
end;
$$;

-- ---------------------------------------------------------------------
-- get_my_access_status: status akses pesanan sendiri TANPA rahasia,
-- untuk daftar pesanan dan halaman bayar. Tidak mencatat "viewed".
-- state: none | active | expired | revoked
-- ---------------------------------------------------------------------
create or replace function public.get_my_access_status(p_order_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_grant public.access_grants%rowtype;
  v_delivery_type text;
begin
  if auth.uid() is null then
    raise exception 'Silakan masuk dulu.';
  end if;

  select * into v_order from public.orders where id = p_order_id;
  if not found or v_order.user_id <> auth.uid() then
    raise exception 'Pesanan tidak ditemukan.';
  end if;

  select * into v_grant from public.access_grants where order_id = p_order_id;
  if not found then
    return jsonb_build_object(
      'state', 'none', 'delivery_type', null,
      'delivered_at', null, 'expires_at', null);
  end if;

  select delivery_type into v_delivery_type
  from public.group_access where id = v_grant.group_access_id;

  return jsonb_build_object(
    'state', case
               when v_grant.revoked_at is not null then 'revoked'
               when v_grant.expires_at <= now() then 'expired'
               else 'active'
             end,
    'delivery_type', v_delivery_type,
    'delivered_at', v_grant.delivered_at,
    'expires_at', v_grant.expires_at
  );
end;
$$;

-- ---------------------------------------------------------------------
-- admin_get_order_access: ringkasan akses satu pesanan untuk panel
-- admin TANPA rahasia. Dipakai untuk pra-isi form: bila grup sudah
-- punya akses aktif, admin tinggal mengirimnya ke pelanggan ini
-- tanpa mengetik ulang kredensial.
-- ---------------------------------------------------------------------
create or replace function public.admin_get_order_access(p_order_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_product_name text;
  v_product_type text;
  v_access public.group_access%rowtype;
  v_grant public.access_grants%rowtype;
  v_has_access boolean;
  v_has_grant boolean;
begin
  if not public.is_admin() then
    raise exception 'Hanya admin yang bisa melihat data akses.';
  end if;

  select * into v_order from public.orders where id = p_order_id;
  if not found then
    raise exception 'Pesanan tidak ditemukan.';
  end if;

  select p.name, p.delivery_type into v_product_name, v_product_type
  from public.groups g
  join public.products p on p.id = g.product_id
  where g.id = v_order.group_id;

  select * into v_access
  from public.group_access
  where group_id = v_order.group_id and status = 'active';
  v_has_access := found;

  select * into v_grant from public.access_grants where order_id = p_order_id;
  v_has_grant := found;

  return jsonb_build_object(
    'group_id', v_order.group_id,
    'product_name', v_product_name,
    'product_delivery_type', coalesce(v_product_type, 'manual'),
    'group_access_active', v_has_access,
    'group_delivery_type', case when v_has_access then v_access.delivery_type end,
    'group_instructions', case when v_has_access then v_access.instructions end,
    'group_valid_until', case when v_has_access then v_access.valid_until end,
    'grant_state', case
                     when not v_has_grant then 'none'
                     when v_grant.revoked_at is not null then 'revoked'
                     when v_grant.expires_at <= now() then 'expired'
                     else 'active'
                   end,
    'grant_delivered_at', case when v_has_grant then v_grant.delivered_at end,
    'grant_expires_at', case when v_has_grant then v_grant.expires_at end
  );
end;
$$;

-- ---------------------------------------------------------------------
-- Hak eksekusi RPC: hanya pengguna login. Pemeriksaan admin/pemilik
-- tetap dilakukan di dalam tiap fungsi.
-- ---------------------------------------------------------------------
revoke execute on function public.admin_set_group_access(uuid, text, jsonb, text, timestamptz) from public, anon;
revoke execute on function public.admin_deliver_access(uuid) from public, anon;
revoke execute on function public.admin_revoke_access(uuid, text) from public, anon;
revoke execute on function public.get_my_access(uuid) from public, anon;
revoke execute on function public.get_my_access_status(uuid) from public, anon;
revoke execute on function public.admin_get_order_access(uuid) from public, anon;

grant execute on function public.admin_set_group_access(uuid, text, jsonb, text, timestamptz) to authenticated;
grant execute on function public.admin_deliver_access(uuid) to authenticated;
grant execute on function public.admin_revoke_access(uuid, text) to authenticated;
grant execute on function public.get_my_access(uuid) to authenticated;
grant execute on function public.get_my_access_status(uuid) to authenticated;
grant execute on function public.admin_get_order_access(uuid) to authenticated;

commit;

-- =====================================================================
-- Pemeriksaan cepat setelah menjalankan (opsional, hanya-baca):
--   select column_name from information_schema.columns
--    where table_schema = 'public' and table_name = 'products'
--      and column_name = 'delivery_type';
--   select proname from pg_proc
--    where pronamespace = 'public'::regnamespace
--      and proname like '%access%';
-- =====================================================================
