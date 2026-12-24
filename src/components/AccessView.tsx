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
    <div className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2">
      <div className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <p className={`break-all text-sm font-semibold text-slate-900 ${mono ? "font-mono" : ""}`}>{value}</p>
      </div>
      <button
        onClick={copy}
        className="shrink-0 rounded-lg border border-emerald-600 px-3 py-1.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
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
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-center">
        <p className="font-semibold text-slate-800">{error}</p>
        <div className="mt-4 flex flex-wrap justify-center gap-4">
          <Link href="/pesanan" className="font-semibold text-emerald-700 hover:underline">
            Ke pesanan saya
          </Link>
          <a
            href={waLink(`Halo pa(un)tungan, saya perlu bantuan soal akses pesanan ${orderId.slice(0, 8)}.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-emerald-700 hover:underline"
          >
            Hubungi admin via WhatsApp
          </a>
        </div>
      </div>
    );
  }
  if (!access) return <p className="text-slate-500">Memuat akses...</p>;

  const secret = access.secret ?? {};

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6">
      <h1 className="text-xl font-extrabold text-slate-900">Akses {access.product_name ?? "layanan"}</h1>
      <p className="mt-1 text-sm text-slate-600">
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
          <div className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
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
              <div className="rounded-lg bg-slate-50 px-3 py-2">
                <p className="text-xs text-slate-500">Tautan aktivasi</p>
                <a
                  href={secret.activation_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="break-all text-sm font-semibold text-emerald-700 hover:underline"
                >
                  {secret.activation_link}
                </a>
              </div>
            )}
            {secret.activation_code && <CopyField label="Kode aktivasi" value={secret.activation_code} />}
          </>
        )}

        {access.instructions && (
          <div className="rounded-lg bg-slate-50 px-4 py-3">
            <p className="text-xs font-semibold text-slate-500">Instruksi</p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-slate-800">{access.instructions}</p>
          </div>
        )}
      </div>

      <div className="mt-6 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
        <p className="font-semibold">Aturan pakai</p>
        <ul className="mt-1 list-disc space-y-1 pl-5">
          <li>Akses ini hanya untuk kamu; jangan dibagikan ke pihak lain.</li>
          <li>Jangan mengubah kata sandi, email, atau profil pengguna lain.</li>
          <li>Gunakan profil yang ditentukan untukmu, bila ada.</li>
          <li>Kalau akses bermasalah, hubungi admin — jangan mencoba mengatur ulang akun sendiri.</li>
        </ul>
      </div>

      <div className="mt-6 flex flex-wrap gap-4">
        <Link href="/pesanan" className="font-semibold text-emerald-700 hover:underline">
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
          className="font-semibold text-emerald-700 hover:underline"
        >
          {access.delivery_type === "invite" ? "Undangan belum sampai" : "Akses bermasalah? Hubungi admin"}
        </a>
      </div>
    </div>
  );
}
