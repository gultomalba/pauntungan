-- =====================================================================
-- Klasifikasi jenis pengiriman produk Populer — skema produksi asli
-- =====================================================================
-- Jalankan HANYA setelah migrasi 20261222000000_account_access.sql
-- berhasil di proyek produksi `pauntungan` (ref apzwsbozijccikeyidln).
--
-- Dasar: verifikasi langsung lewat API produksi 24 Desember 2026.
-- Populer asli = TEPAT 38 produk; penanda is_popular dan
-- badge='Populer' sepakat. Ke-38 slug di bawah adalah daftar
-- lengkapnya (menggantikan daftar 33 slug sebelumnya yang keliru).
--
-- Klasifikasi 38 slug: 16 shared_account / 10 invite /
-- 12 manual (PERLU DICEK). Pola pengiriman per layanan mengikuti
-- pola paket keluarga/tim vs akun bersama; cara pemasok benar-benar
-- menyerahkan akun bisa berbeda. Yang tidak yakin dibiarkan
-- 'manual' bertanda PERLU DICEK — konservatif, jangan ditebak.
--
-- Update berdasarkan slug saja; aman dijalankan ulang; produk
-- non-Populer tidak disentuh (tetap 'manual') sesuai keputusan fase 1.
--
-- ---------------------------------------------------------------------
-- PEMERIKSAAN AWAL (pre-check, hanya-baca) — jalankan DULU:
--
--   -- a) Daftar Populer asli (harusnya tepat 38 baris, slug sama
--   --    dengan daftar file ini):
--   select slug, name, badge, is_popular, period, seats_per_group
--   from public.products
--   where is_popular or badge = 'Populer'
--   order by slug;
--
--   -- b) Populer asli yang BELUM ada di daftar 38 slug file ini
--   --    (diharapkan kosong):
--   select slug, name from public.products
--   where (is_popular or badge = 'Populer')
--     and slug not in (
--       'adobe-after-effects','adobe-illustrator','adobe-lightroom-cc',
--       'adobe-photoshop','adobe-premiere-pro','apple-music',
--       'audiobooks','capcut-pro','chatgpt-plus','claude-code',
--       'claude-no-code','claude-pro-max-ultra','cloudflare-pro',
--       'dropbox-family','dropbox-plus','duolingo','google-gemini',
--       'google-workspace-business-starter','kompas-id-premium',
--       'lemonaide','linkedin-learning','linkedin-premium-business',
--       'linkedin-premium-career','microsoft-office-365','netflix',
--       'openai-codex','pdf-ai','slack-pro','smallpdf','spotify',
--       'super-grok','tradingview-premium','udemy-personal-plan',
--       'vercel-pro','x-premium','youtube-premium','zerogpt',
--       'zoom-pro')
--   order by slug;
--
--   -- c) Slug file ini yang tidak ada / bukan Populer di DB asli
--   --    (diharapkan kosong):
--   select slug, name, badge, is_popular from public.products
--   where slug in (
--       'adobe-after-effects','adobe-illustrator','adobe-lightroom-cc',
--       'adobe-photoshop','adobe-premiere-pro','apple-music',
--       'audiobooks','capcut-pro','chatgpt-plus','claude-code',
--       'claude-no-code','claude-pro-max-ultra','cloudflare-pro',
--       'dropbox-family','dropbox-plus','duolingo','google-gemini',
--       'google-workspace-business-starter','kompas-id-premium',
--       'lemonaide','linkedin-learning','linkedin-premium-business',
--       'linkedin-premium-career','microsoft-office-365','netflix',
--       'openai-codex','pdf-ai','slack-pro','smallpdf','spotify',
--       'super-grok','tradingview-premium','udemy-personal-plan',
--       'vercel-pro','x-premium','youtube-premium','zerogpt',
--       'zoom-pro')
--     and not (is_popular or badge = 'Populer');
-- =====================================================================

begin;

-- shared_account — email + kata sandi akun bersama (+ profil/PIN)
update public.products set delivery_type = 'shared_account'
where slug in (
  'capcut-pro',          -- akun CapCut bersama
  'chatgpt-plus',        -- akun bersama
  'claude-code',         -- akun bersama
  'claude-no-code',      -- akun bersama
  'claude-pro-max-ultra',-- akun bersama
  'kompas-id-premium',   -- akun bersama
  'netflix',             -- akun bersama + profil/PIN
  'openai-codex',        -- akun bersama
  'pdf-ai',              -- akun bersama
  'smallpdf',            -- akun bersama
  'super-grok',          -- akun bersama
  'tradingview-premium', -- akun bersama
  'udemy-personal-plan', -- akun bersama
  'x-premium',           -- akun bersama
  'zerogpt',             -- akun bersama (pola pemasok perlu dicek)
  'zoom-pro'             -- akun bersama
);

-- invite — undangan ke email pelanggan sendiri (keluarga/tim/workspace)
update public.products set delivery_type = 'invite'
where slug in (
  'apple-music',                     -- paket family
  'dropbox-family',                  -- paket family
  'duolingo',                        -- paket family
  'google-gemini',                   -- paket family
  'google-workspace-business-starter',-- undangan workspace
  'microsoft-office-365',            -- paket family
  'slack-pro',                       -- undangan workspace
  'spotify',                         -- paket family
  'vercel-pro',                      -- undangan tim
  'youtube-premium'                  -- paket family
);

-- manual — PERLU DICEK Gultom/pemasok sebelum diklasifikasikan
update public.products set delivery_type = 'manual'
where slug in (
  'adobe-after-effects',    -- PERLU DICEK: lisensi tim (invite) atau akun bersama?
  'adobe-illustrator',      -- PERLU DICEK: lisensi tim (invite) atau akun bersama?
  'adobe-lightroom-cc',     -- PERLU DICEK: lisensi tim (invite) atau akun bersama?
  'adobe-photoshop',        -- PERLU DICEK: lisensi tim (invite) atau akun bersama?
  'adobe-premiere-pro',     -- PERLU DICEK: lisensi tim (invite) atau akun bersama?
  'audiobooks',             -- PERLU DICEK: pola penyerahan pemasok
  'cloudflare-pro',         -- PERLU DICEK: undangan akun/tim atau akun bersama?
  'dropbox-plus',           -- PERLU DICEK: akun bersama atau lisensi per email?
  'lemonaide',              -- PERLU DICEK: pola penyerahan pemasok
  'linkedin-learning',      -- PERLU DICEK: lisensi per email atau akun bersama?
  'linkedin-premium-business',-- PERLU DICEK: lisensi per email atau akun bersama?
  'linkedin-premium-career' -- PERLU DICEK: lisensi per email atau akun bersama?
);

commit;

-- Pemeriksaan setelah menjalankan (hanya-baca):
--   select delivery_type, count(*) from public.products
--    where is_popular or badge = 'Populer' group by delivery_type;
--   -- Diharapkan tepat: 16 shared_account / 10 invite / 12 manual
--   -- dari 38 produk Populer.
--   select slug, name, delivery_type from public.products
--    where delivery_type <> 'manual'
--      and not (is_popular or badge = 'Populer');
--   -- harus kosong.
