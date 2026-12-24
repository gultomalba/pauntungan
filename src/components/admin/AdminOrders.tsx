"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { formatRupiah } from "@/lib/products";
import AdminAccessPanel from "@/components/admin/AdminAccessPanel";

type Row = {
  id: string;
  amount: number;
  dp_percent: number;
  dp_amount: number;
  stage: "dp" | "settlement";
  paid_amount: number;
  unique_code: number;
  status: string;
  created_at: string;
  proof_path: string | null;
  proof_uploaded_at: string | null;
  profiles: { full_name: string | null; whatsapp: string | null } | null;
  groups: { products: { name: string } | null } | null;
};

const tabs = [
  { key: "awaiting_verification", label: "Menunggu verifikasi" },
  { key: "pending", label: "Belum bayar" },
  { key: "dp_paid", label: "DP terverifikasi" },
  { key: "paid", label: "Lunas" },
  { key: "cancelled", label: "Dibatalkan" },
];

const fmt = (s: string) => new Date(s).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
const due = (o: Row) => (o.stage === "dp" ? o.dp_amount : o.amount - o.dp_amount);
const stageLabel = (o: Row) =>
  o.stage === "settlement" ? "pelunasan" : o.dp_percent === 100 ? "pembayaran lunas" : `DP ${o.dp_percent}%`;

export default function AdminOrders() {
  const [tab, setTab] = useState("awaiting_verification");
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [proofs, setProofs] = useState<Record<string, string>>({});
  const [confirming, setConfirming] = useState<{ id: string; kind: "confirm" | "settle" } | null>(null);
  const [rejecting, setRejecting] = useState<{ id: string; reason: string } | null>(null);

  const load = useCallback(async () => {
    setRows(null);
    setError(null);
    const { data, error } = await createClient()
      .from("orders")
      .select(
        "id, amount, dp_percent, dp_amount, stage, paid_amount, unique_code, status, created_at, proof_path, proof_uploaded_at, profiles(full_name, whatsapp), groups(products(name))"
      )
      .eq("status", tab)
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) setError("Gagal memuat pesanan.");
    else setRows(data as unknown as Row[]);
  }, [tab]);

  useEffect(() => {
    load();
  }, [load]);

  async function showProof(o: Row) {
    if (!o.proof_path) return;
    const { data, error } = await createClient().storage.from("payment-proofs").createSignedUrl(o.proof_path, 300);
    if (error || !data) setError("Gagal membuka bukti pembayaran.");
    else setProofs((p) => ({ ...p, [o.id]: data.signedUrl }));
  }

  function confirmMessage(o: Row, kind: "confirm" | "settle") {
    return kind === "confirm"
      ? `Pastikan ${formatRupiah(due(o) + o.unique_code)} (tepat, termasuk kode unik) sudah masuk di mutasi rekening/aplikasi merchant. Konfirmasi ${stageLabel(o)}?`
      : `Tagih sisa ${formatRupiah(o.amount - o.paid_amount)} kepada pelanggan ini?`;
  }

  async function act(o: Row, kind: "confirm" | "reject" | "settle", reason = "") {
    if (kind === "reject" && !reason.trim()) return;
    setConfirming(null);
    setRejecting(null);

    setBusyId(o.id);
    setError(null);
    const supabase = createClient();
    const { error } =
      kind === "confirm"
        ? await supabase.rpc("confirm_payment", { p_order_id: o.id })
        : kind === "reject"
          ? await supabase.rpc("reject_payment", { p_order_id: o.id, p_reason: reason })
          : await supabase.rpc("request_settlement", { p_order_id: o.id });
    if (error) setError(error.message);
    await load();
    setBusyId(null);
  }

  return (
    <div>
      <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
        Konfirmasi hanya setelah nominal yang <b>persis sama</b> (termasuk kode unik) terlihat di mutasi rekening atau
        aplikasi merchant. Foto bukti saja belum cukup.
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
              tab === t.key ? "bg-emerald-600 text-white" : "border border-slate-300 bg-white text-slate-700 hover:border-emerald-600"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && <p className="mt-4 rounded bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      {rows === null && !error && <p className="mt-6 text-slate-500">Memuat...</p>}
      {rows && rows.length === 0 && <p className="mt-6 text-slate-500">Tidak ada pesanan di tab ini.</p>}

      <ul className="mt-5 space-y-4">
        {rows?.map((o) => (
          <li key={o.id} className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-slate-900">{o.groups?.products?.name ?? "Layanan"}</p>
                <p className="text-sm text-slate-600">
                  {o.profiles?.full_name || "Tanpa nama"}
                  {o.profiles?.whatsapp && <>{" · "}{o.profiles.whatsapp}</>}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  #{o.id.slice(0, 8)} · dibuat {fmt(o.created_at)}
                  {o.proof_uploaded_at ? ` · bukti ${fmt(o.proof_uploaded_at)}` : ""}
                </p>
              </div>
              <div className="text-right">
                {o.status === "dp_paid" || o.status === "paid" ? (
                  <>
                    <p className="text-xs text-slate-500">Harga {formatRupiah(o.amount)}</p>
                    <p className="text-sm font-bold text-slate-900">Dibayar {formatRupiah(o.paid_amount)}</p>
                    {o.status === "dp_paid" && (
                      <p className="text-xs text-slate-500">Sisa {formatRupiah(o.amount - o.paid_amount)}</p>
                    )}
                  </>
                ) : (
                  <>
                    <p className="text-xs text-slate-500">Harus masuk ({stageLabel(o)})</p>
                    <p className="text-xl font-extrabold text-slate-900">{formatRupiah(due(o) + o.unique_code)}</p>
                    <p className="text-xs text-slate-500">kode unik {o.unique_code}</p>
                  </>
                )}
              </div>
            </div>

            {o.proof_path && (
              <div className="mt-3">
                {proofs[o.id] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={proofs[o.id]} alt="Bukti pembayaran" className="max-h-96 rounded-lg border border-slate-200" />
                ) : (
                  <button onClick={() => showProof(o)} className="text-sm font-semibold text-emerald-700 hover:underline">
                    Lihat bukti pembayaran
                  </button>
                )}
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-3">
              {(o.status === "awaiting_verification" || o.status === "pending") && (
                <button
                  onClick={() => setConfirming({ id: o.id, kind: "confirm" })}
                  disabled={busyId === o.id}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  Konfirmasi {stageLabel(o)}
                </button>
              )}
              {o.status === "awaiting_verification" && (
                <button
                  onClick={() => setRejecting({ id: o.id, reason: "" })}
                  disabled={busyId === o.id}
                  className="rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  Tolak bukti
                </button>
              )}
              {o.status === "dp_paid" && (
                <button
                  onClick={() => setConfirming({ id: o.id, kind: "settle" })}
                  disabled={busyId === o.id}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  Minta pelunasan
                </button>
              )}
            </div>

            {rejecting?.id === o.id && (
              <div className="mt-3 flex flex-wrap items-center gap-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
                <label className="flex flex-wrap items-center gap-2">
                  Alasan penolakan (akan dilihat pelanggan):
                  <input
                    value={rejecting.reason}
                    onChange={(e) => setRejecting({ id: o.id, reason: e.target.value })}
                    autoFocus
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                  />
                </label>
                <button onClick={() => act(o, "reject", rejecting.reason.trim())} disabled={busyId === o.id || !rejecting.reason.trim()} className="rounded-lg bg-emerald-600 px-3 py-1 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">Ya</button>
                <button onClick={() => setRejecting(null)} className="rounded-lg border border-slate-300 bg-white px-3 py-1 font-semibold text-slate-700 hover:border-slate-400">Batal</button>
              </div>
            )}

            {confirming?.id === o.id && (
              <div className="mt-3 flex flex-wrap items-center gap-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
                <span>{confirmMessage(o, confirming.kind)} Yakin?</span>
                <button onClick={() => act(o, confirming.kind)} disabled={busyId === o.id} className="rounded-lg bg-emerald-600 px-3 py-1 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">Ya</button>
                <button onClick={() => setConfirming(null)} className="rounded-lg border border-slate-300 bg-white px-3 py-1 font-semibold text-slate-700 hover:border-slate-400">Batal</button>
              </div>
            )}

            {/* Nomor WhatsApp pelanggan tersimpan di profiles.whatsapp
                (skema produksi terverifikasi 2026-12-22). */}
            {(o.status === "paid" || o.status === "dp_paid") && (
              <AdminAccessPanel
                orderId={o.id}
                status={o.status}
                productName={o.groups?.products?.name ?? "Layanan"}
                customerName={o.profiles?.full_name ?? null}
                customerWhatsapp={o.profiles?.whatsapp ?? null}
              />
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}