"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { waLink } from "@/lib/company";
import { deliveryTypeLabels, fmtDate, remainingLabel, type MyAccess } from "@/lib/access";

function CopyField({ label, value, mono = true }: { label: string; value: string; mono?: boolean }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }
  return (
    <div className="flex items-center justify-between gap-3 border border-dashed border-[#c9c0aa] bg-[#f7f3e8] px-3.5 py-3">
      <div className="min-w-0">
        <p className="font-mono text-xs font-bold uppercase tracking-wide text-[#526258]">{label}</p>
        <p className={`mt-1 break-all text-sm font-bold leading-6 text-[#14231b] ${mono ? "font-mono" : ""}`}>{value}</p>
      </div>
      <button
        onClick={copy}
        className="inline-flex min-h-11 shrink-0 items-center rounded-md bg-[#83cd11] px-4 py-2 text-sm font-extrabold text-[#14231b] transition hover:bg-[#96dd2b] active:translate-y-px"
      >
        {copied ? "Tersalin" : "Salin"}
      </button>
    </div>
  );
}

export default function AccessView({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [access, setAccess] = useState<MyAccess | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (cancelled) return;
      if (!user) {
        router.push("/masuk");
        return;
      }
      const { data, error } = await supabase.rpc("get_my_access", { p_order_id: orderId });
      if (cancelled) return;
      if (error) setError(error.message);
      else setAccess(data as MyAccess);
    })();
    return () => {
      cancelled = true;
    };
  }, [orderId, router]);

  if (error) {
    return (
      <div className="border border-[#d8d0bd] bg-[#fffdf6] p-6 text-center shadow-[6px_6px_0_#e7dfca]">
        <p className="font-bold leading-6 text-[#14231b]" role="alert">{error}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link href="/pesanan" className="inline-flex min-h-11 items-center rounded-md border border-[#024524] bg-white px-4 py-2 font-extrabold text-[#024524] transition hover:bg-[#eef5e4] active:translate-y-px">
            Ke pesanan saya
          </Link>
          <a
            href={waLink(`Halo pa(un)tungan, saya perlu bantuan soal akses pesanan ${orderId.slice(0, 8)}.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center rounded-md bg-[#024524] px-4 py-2 font-extrabold text-white transition hover:bg-[#01351c] active:translate-y-px"
          >
            Hubungi admin via WhatsApp
          </a>
        </div>
      </div>
    );
  }
  if (!access) return <p className="border border-[#d8d0bd] bg-[#fffdf6] p-5 text-[#43534a]" role="status">Memuat akses...</p>;

  const secret = access.secret ?? {};

  return (
    <div className="border border-[#d8d0bd] bg-[#fffdf6] p-6 shadow-[7px_7px_0_#d9e8c7] sm:p-8">
      <p className="-mx-6 -mt-6 mb-6 bg-[#024524] px-6 py-3 font-mono text-xs font-bold uppercase tracking-wide text-[#d9e8c7] sm:-mx-8 sm:-mt-8 sm:px-8">Akses pesananmu</p>
      <h1 className="text-3xl font-extrabold tracking-tight text-[#14231b]">Akses {access.product_name ?? "layanan"}</h1>
      <p className="mt-2 text-sm leading-6 text-[#526258]">
        {deliveryTypeLabels[access.delivery_type]} · berlaku s.d. <b>{fmtDate(access.expires_at)}</b> (
        {remainingLabel(access.expires_at)})
      </p>

      <div className="mt-5 space-y-3">
        {access.delivery_type === "shared_account" && (
          <>
            {secret.email && <CopyField label="Email" value={secret.email} />}
            {secret.password && <CopyField label="Kata sandi" value={secret.password} />}
            {secret.profile_name && <CopyField label="Nama profil" value={secret.profile_name} mono={false} />}
            {secret.pin && <CopyField label="PIN profil" value={secret.pin} />}
          </>
        )}

        {access.delivery_type === "invite" && (
          <div className="border border-[#9fb09a] bg-[#eef5e4] px-4 py-3 text-sm leading-6 text-[#24352b]">
            Undangan sudah dikirim
            {secret.invite_email ? (
              <>
                {" "}
                ke <b>{secret.invite_email}</b>
              </>
            ) : (
              " ke email kamu"
            )}
            {secret.invited_at ? ` pada ${fmtDate(secret.invited_at)}` : ""}. Periksa kotak masuk (termasuk folder
            spam/promosi), lalu terima undangannya untuk mulai memakai layanan dengan akunmu sendiri.
          </div>
        )}

        {access.delivery_type === "activation_link" && (
          <>
            {secret.activation_link && (
              <div className="border border-dashed border-[#c9c0aa] bg-[#f7f3e8] px-3.5 py-3">
                <p className="font-mono text-xs font-bold uppercase tracking-wide text-[#526258]">Tautan aktivasi</p>
                <a
                  href={secret.activation_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex min-h-11 items-center break-all text-sm font-bold leading-6 text-[#024524] underline decoration-[#83cd11] decoration-2 underline-offset-4"
                >
                  {secret.activation_link}
                </a>
              </div>
            )}
            {secret.activation_code && <CopyField label="Kode aktivasi" value={secret.activation_code} />}
          </>
        )}

        {access.instructions && (
          <div className="border border-[#d8d0bd] bg-white px-4 py-3">
            <p className="font-mono text-xs font-bold uppercase tracking-wide text-[#526258]">Instruksi</p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-[#24352b]">{access.instructions}</p>
          </div>
        )}
      </div>

      <div className="mt-6 border border-amber-300 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950">
        <p className="font-extrabold">Aturan pakai</p>
        <ul className="mt-1 list-disc space-y-1 pl-5">
          <li>Akses ini hanya untuk kamu; jangan dibagikan ke pihak lain.</li>
          <li>Jangan mengubah kata sandi, email, atau profil pengguna lain.</li>
          <li>Gunakan profil yang ditentukan untukmu, bila ada.</li>
          <li>Kalau akses bermasalah, hubungi admin. Jangan mencoba mengatur ulang akun sendiri.</li>
        </ul>
      </div>

      <div className="mt-6 flex flex-wrap gap-3 border-t border-dashed border-[#d8d0bd] pt-5">
        <Link href="/pesanan" className="inline-flex min-h-11 items-center rounded-md border border-[#024524] bg-white px-4 py-2 font-extrabold text-[#024524] transition hover:bg-[#eef5e4] active:translate-y-px">
          Ke pesanan saya
        </Link>
        <a
          href={waLink(
            access.delivery_type === "invite"
              ? `Halo pa(un)tungan, undangan akses pesanan ${orderId.slice(0, 8)} belum sampai ke email saya.`
              : `Halo pa(un)tungan, akses pesanan ${orderId.slice(0, 8)} bermasalah, mohon dibantu.`
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center rounded-md bg-[#024524] px-4 py-2 font-extrabold text-white transition hover:bg-[#01351c] active:translate-y-px"
        >
          {access.delivery_type === "invite" ? "Undangan belum sampai" : "Akses bermasalah? Hubungi admin"}
        </a>
      </div>
    </div>
  );
}
