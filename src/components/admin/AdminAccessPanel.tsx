"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  deliveryTypeLabels,
  fmtDate,
  isDeliveryType,
  type AccessSecret,
  type AdminOrderAccess,
  type DeliveryType,
} from "@/lib/access";

type Props = {
  orderId: string;
  status: string; // "paid" | "dp_paid"
  productName: string;
  customerName: string | null;
  customerWhatsapp: string | null;
};

const waNumber = (n: string) => n.replace(/\D/g, "").replace(/^0/, "62");
const inputCls =
  "mt-1.5 min-h-12 w-full rounded-md border border-[#b9ad8f] bg-white px-3.5 py-3 text-base text-[#14231b] outline-none transition focus:border-[#024524]";
const labelCls = "block text-sm font-bold text-[#24352b]";
const deliveryTypeShortLabels: Record<DeliveryType, string> = {
  shared_account: "Akun bersama",
  invite: "Undangan email",
  activation_link: "Tautan / kode aktivasi",
  manual: "Instruksi manual",
};

/**
 * Panel akses akun untuk satu pesanan di halaman admin.
 * - paid: "Kirim akses" (simpan akses grup bila perlu, lalu kirim ke pelanggan)
 * - dp_paid: "Siapkan akses" (simpan akses grup saja; grant dibuat setelah lunas)
 * Kredensial tidak pernah dimuat kembali ke browser: RPC status hanya
 * memberi tahu apakah grup sudah punya akses aktif.
 */
export default function AdminAccessPanel({ orderId, status, productName, customerName, customerWhatsapp }: Props) {
  const [info, setInfo] = useState<AdminOrderAccess | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [delivered, setDelivered] = useState(false);
  const [confirmReplace, setConfirmReplace] = useState(false);
  const [revoking, setRevoking] = useState<string | null>(null);

  // Isi form
  const [deliveryType, setDeliveryType] = useState<DeliveryType>("manual");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [profileName, setProfileName] = useState("");
  const [pin, setPin] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [invitedAt, setInvitedAt] = useState("");
  const [activationLink, setActivationLink] = useState("");
  const [activationCode, setActivationCode] = useState("");
  const [instructions, setInstructions] = useState("");
  const [validUntil, setValidUntil] = useState("");

  const applyInfo = useCallback((parsed: AdminOrderAccess) => {
    setInfo(parsed);
    setLoadError(null);
    // Pra-isi jenis pengiriman dari klasifikasi produk (atau akses grup yang ada).
    const preset = parsed.group_delivery_type ?? parsed.product_delivery_type;
    if (isDeliveryType(preset)) setDeliveryType(preset);
    if (parsed.group_instructions) setInstructions(parsed.group_instructions);
    if (parsed.group_valid_until) setValidUntil(parsed.group_valid_until.slice(0, 10));
  }, []);

  const load = useCallback(async () => {
    const { data, error } = await createClient().rpc("admin_get_order_access", { p_order_id: orderId });
    if (error) {
      setLoadError("Data akses belum bisa dimuat. Pastikan migrasi akses akun sudah dijalankan di Supabase.");
      return;
    }
    applyInfo(data as AdminOrderAccess);
  }, [orderId, applyInfo]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await createClient().rpc("admin_get_order_access", { p_order_id: orderId });
      if (cancelled) return;
      if (error) {
        setLoadError("Data akses belum bisa dimuat. Pastikan migrasi akses akun sudah dijalankan di Supabase.");
        return;
      }
      applyInfo(data as AdminOrderAccess);
    })();
    return () => {
      cancelled = true;
    };
  }, [orderId, applyInfo]);

  const isPaid = status === "paid";
  const grantActive = info?.grant_state === "active";

  function buildSecret(): AccessSecret {
    switch (deliveryType) {
      case "shared_account":
        return {
          email: email.trim(),
          password,
          ...(profileName.trim() ? { profile_name: profileName.trim() } : {}),
          ...(pin.trim() ? { pin: pin.trim() } : {}),
        };
      case "invite":
        return {
          ...(inviteEmail.trim() ? { invite_email: inviteEmail.trim() } : {}),
          ...(invitedAt ? { invited_at: invitedAt } : {}),
        };
      case "activation_link":
        return {
          ...(activationLink.trim() ? { activation_link: activationLink.trim() } : {}),
          ...(activationCode.trim() ? { activation_code: activationCode.trim() } : {}),
        };
      case "manual":
        return {};
    }
  }

  function validate(): string | null {
    if (deliveryType === "shared_account" && (!email.trim() || !password))
      return "Isi email dan kata sandi akun bersama.";
    if (deliveryType === "activation_link" && !activationLink.trim() && !activationCode.trim())
      return "Isi tautan atau kode aktivasi.";
    if (deliveryType === "manual" && !instructions.trim()) return "Isi instruksi untuk pelanggan.";
    return null;
  }

  /** Simpan akses grup dari form, lalu (bila lunas) kirim ke pelanggan. */
  async function saveAndMaybeDeliver() {
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    if (info?.group_access_active && !confirmReplace) {
      setConfirmReplace(true);
      return;
    }
    setConfirmReplace(false);
    setBusy(true);
    setError(null);
    const supabase = createClient();
    const { error: setErrorRpc } = await supabase.rpc("admin_set_group_access", {
      p_group_id: info?.group_id,
      p_delivery_type: deliveryType,
      p_secret: buildSecret(),
      p_instructions: instructions.trim() || null,
      p_valid_until: validUntil ? new Date(`${validUntil}T23:59:59`).toISOString() : null,
    });
    if (setErrorRpc) {
      setError(setErrorRpc.message);
      setBusy(false);
      return;
    }
    // Jangan simpan kredensial di state browser lebih lama dari perlu.
    setPassword("");
    setPin("");
    setActivationLink("");
    setActivationCode("");
    if (isPaid) await deliver(supabase);
    await load();
    setBusy(false);
  }

  /** Kirim akses grup yang sudah ada ke pelanggan ini (tanpa mengetik ulang). */
  async function deliverExisting() {
    setBusy(true);
    setError(null);
    await deliver(createClient());
    await load();
    setBusy(false);
  }

  async function deliver(supabase: ReturnType<typeof createClient>) {
    const { error } = await supabase.rpc("admin_deliver_access", { p_order_id: orderId });
    if (error) setError(error.message);
    else setDelivered(true);
  }

  async function revoke() {
    const reason = (revoking ?? "").trim();
    if (!reason) return;
    setRevoking(null);
    setBusy(true);
    setError(null);
    const { error } = await createClient().rpc("admin_revoke_access", {
      p_order_id: orderId,
      p_reason: reason,
    });
    if (error) setError(error.message);
    else setDelivered(false);
    await load();
    setBusy(false);
  }

  const waText =
    `Halo ${customerName || "kak"}, akses ${productName} kamu sudah tersedia. ` +
    `Silakan masuk ke situs pa(un)tungan, buka Pesanan Saya, lalu tekan Lihat akses. ` +
    `Demi keamanan, kredensial tidak kami kirim lewat WhatsApp.`;

  return (
    <div className="mt-5 border-t border-dashed border-[#c9c0aa] pt-4">
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="inline-flex min-h-11 items-center rounded-md bg-[#024524] px-4 py-2 text-sm font-extrabold text-white transition hover:bg-[#01351c] active:translate-y-px"
        >
          {isPaid ? "Kirim akses" : "Siapkan akses"}
        </button>
        {info && (
          <span className="text-sm font-semibold leading-6 text-[#526258]">
            {grantActive && info.grant_expires_at
              ? `Akses sudah terkirim, berlaku s.d. ${fmtDate(info.grant_expires_at)}.`
              : info.grant_state === "revoked"
                ? "Akses pesanan ini dicabut."
                : info.grant_state === "expired"
                  ? "Akses pesanan ini sudah kedaluwarsa."
                  : info.group_access_active
                    ? "Grup sudah punya akses aktif, tinggal dikirim."
                    : isPaid
                      ? "Akses belum dikirim."
                      : "Akses grup belum disiapkan."}
          </span>
        )}
        {grantActive && (
          <button
            onClick={() => setRevoking("")}
            disabled={busy}
            className="inline-flex min-h-11 items-center rounded-md border border-red-300 bg-white px-4 py-2 text-sm font-extrabold text-red-800 transition hover:border-red-500 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cabut akses
          </button>
        )}
      </div>

      {revoking !== null && (
        <div className="mt-3 flex flex-wrap items-center gap-3 border border-amber-300 bg-amber-50 px-3 py-3 text-sm leading-6 text-amber-950">
          <label className="flex flex-wrap items-center gap-2 font-semibold">
            Alasan pencabutan akses (akan dilihat pelanggan):
            <input
              value={revoking}
              onChange={(e) => setRevoking(e.target.value)}
              autoFocus
              className="min-h-11 rounded-md border border-[#b9ad8f] bg-white px-3 py-2 text-sm text-[#14231b] outline-none focus:border-[#024524]"
            />
          </label>
          <button onClick={revoke} disabled={busy || !revoking.trim()} className="inline-flex min-h-11 items-center rounded-md bg-[#024524] px-4 py-2 font-extrabold text-white transition hover:bg-[#01351c] active:translate-y-px disabled:cursor-not-allowed disabled:bg-[#ddd6c3] disabled:text-[#43534a]">Ya, lanjutkan</button>
          <button onClick={() => setRevoking(null)} className="inline-flex min-h-11 items-center rounded-md border border-[#b9ad8f] bg-white px-4 py-2 font-bold text-[#43534a] transition hover:border-[#024524] active:translate-y-px">Tidak jadi</button>
        </div>
      )}

      {loadError && <p className="mt-3 border border-amber-300 bg-amber-50 px-3 py-2 text-sm font-semibold leading-6 text-amber-950" role="alert">{loadError}</p>}

      {(delivered || grantActive) && customerWhatsapp && (
        <a
          href={`https://wa.me/${waNumber(customerWhatsapp)}?text=${encodeURIComponent(waText)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex min-h-11 items-center rounded-md border border-[#024524] bg-white px-4 py-2 text-sm font-extrabold text-[#024524] transition hover:bg-[#eef5e4] active:translate-y-px"
        >
          Kabari pelanggan via WhatsApp (tanpa kredensial)
        </a>
      )}

      {open && info && (
        <div className="mt-4 border border-[#d8d0bd] bg-[#f7f3e8] p-4 sm:p-5">
          {info.group_access_active && (
            <div className="mb-4 border border-[#9fb09a] bg-[#eef5e4] px-3 py-2 text-sm leading-6 text-[#24352b]">
              Grup ini sudah punya akses aktif
              {info.group_delivery_type ? ` (${deliveryTypeLabels[info.group_delivery_type]})` : ""}
              {info.group_valid_until ? `, akun berlaku s.d. ${fmtDate(info.group_valid_until)}` : ""}.
              {isPaid && !grantActive
                ? " Kamu bisa langsung mengirimnya ke pelanggan ini, atau mengisi form di bawah untuk mengganti akses grup."
                : " Mengisi form di bawah akan mengganti akses untuk semua pelanggan di grup ini."}
            </div>
          )}

          {isPaid && info.group_access_active && !grantActive && (
            <button
              onClick={deliverExisting}
              disabled={busy}
              className="mb-4 inline-flex min-h-11 items-center rounded-md bg-[#024524] px-4 py-2 text-sm font-extrabold text-white transition hover:bg-[#01351c] active:translate-y-px disabled:cursor-not-allowed disabled:bg-[#ddd6c3] disabled:text-[#43534a]"
            >
              {busy ? "Mengirim..." : "Kirim akses grup yang sudah ada"}
            </button>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelCls}>
              Jenis pengiriman
              <select
                value={deliveryType}
                onChange={(e) => setDeliveryType(e.target.value as DeliveryType)}
                className={`${inputCls} pr-10 text-sm`}
              >
                {(Object.keys(deliveryTypeLabels) as DeliveryType[]).map((t) => (
                  <option key={t} value={t}>
                    {deliveryTypeShortLabels[t]}
                  </option>
                ))}
              </select>
            </label>
            <label className={labelCls}>
              Akun pemasok berlaku s.d. (boleh kosong)
              <input type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} className={inputCls} />
            </label>

            {deliveryType === "shared_account" && (
              <>
                <label className={labelCls}>
                  Email akun bersama
                  <input value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="off" className={inputCls} />
                </label>
                <label className={labelCls}>
                  Kata sandi
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    className={inputCls}
                  />
                </label>
                <label className={labelCls}>
                  Nama profil (bila ada)
                  <input value={profileName} onChange={(e) => setProfileName(e.target.value)} className={inputCls} />
                </label>
                <label className={labelCls}>
                  PIN profil (bila ada)
                  <input value={pin} onChange={(e) => setPin(e.target.value)} autoComplete="off" className={inputCls} />
                </label>
              </>
            )}

            {deliveryType === "invite" && (
              <>
                <label className={labelCls}>
                  Email pelanggan yang diundang
                  <input value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} className={inputCls} />
                </label>
                <label className={labelCls}>
                  Tanggal undangan dikirim
                  <input type="date" value={invitedAt} onChange={(e) => setInvitedAt(e.target.value)} className={inputCls} />
                </label>
                <p className="text-sm leading-6 text-[#526258] sm:col-span-2">
                  Kirim undangannya dari layanan terkait ke email pelanggan, lalu catat di sini. Jangan pernah meminta
                  kata sandi akun pribadi pelanggan.
                </p>
              </>
            )}

            {deliveryType === "activation_link" && (
              <>
                <label className={labelCls}>
                  Tautan aktivasi
                  <input value={activationLink} onChange={(e) => setActivationLink(e.target.value)} className={inputCls} />
                </label>
                <label className={labelCls}>
                  Kode aktivasi
                  <input value={activationCode} onChange={(e) => setActivationCode(e.target.value)} className={inputCls} />
                </label>
              </>
            )}
          </div>

          <label className={`${labelCls} mt-4`}>
            Instruksi untuk pelanggan{deliveryType === "manual" ? " (wajib)" : " (boleh kosong)"}
            <textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              rows={3}
              placeholder="Mis. pakai profil bernama …, jangan mengubah kata sandi atau profil lain."
              className={inputCls}
            />
          </label>
          <p className="mt-2 text-xs font-semibold leading-5 text-[#526258]">
            Instruksi ini tidak terenkripsi: jangan tulis kata sandi/PIN di sini, gunakan kolom khusus di atas.
          </p>

          {error && <p className="mt-3 border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold leading-6 text-red-800" role="alert">{error}</p>}

          {confirmReplace && (
            <div className="mt-3 flex flex-wrap items-center gap-3 border border-amber-300 bg-amber-50 px-3 py-3 text-sm leading-6 text-amber-950">
              <span>Grup ini sudah punya akses aktif. Menyimpan form ini akan menggantinya untuk semua pelanggan di grup yang sama. Lanjutkan? Yakin?</span>
              <button onClick={saveAndMaybeDeliver} disabled={busy} className="inline-flex min-h-11 items-center rounded-md bg-[#024524] px-4 py-2 font-extrabold text-white transition hover:bg-[#01351c] active:translate-y-px disabled:cursor-not-allowed disabled:bg-[#ddd6c3] disabled:text-[#43534a]">Ya, lanjutkan</button>
              <button onClick={() => setConfirmReplace(false)} className="inline-flex min-h-11 items-center rounded-md border border-[#b9ad8f] bg-white px-4 py-2 font-bold text-[#43534a] transition hover:border-[#024524] active:translate-y-px">Tidak jadi</button>
            </div>
          )}

          <button
            onClick={saveAndMaybeDeliver}
            disabled={busy}
            className="mt-4 inline-flex min-h-11 items-center rounded-md bg-[#024524] px-4 py-2 text-sm font-extrabold text-white transition hover:bg-[#01351c] active:translate-y-px disabled:cursor-not-allowed disabled:bg-[#ddd6c3] disabled:text-[#43534a]"
          >
            {busy
              ? "Menyimpan..."
              : isPaid
                ? info.group_access_active
                  ? "Ganti akses grup & kirim ke pelanggan"
                  : "Simpan akses & kirim ke pelanggan"
                : info.group_access_active
                  ? "Ganti akses grup"
                  : "Simpan akses grup (kirim setelah lunas)"}
          </button>
        </div>
      )}
      {open && !info && !loadError && <p className="mt-3 border border-[#d8d0bd] bg-[#f7f3e8] p-4 text-sm text-[#526258]" role="status">Memuat data akses...</p>}
    </div>
  );
}
