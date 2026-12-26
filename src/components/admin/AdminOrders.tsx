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
const waNumber = (n: string) => n.replace(/\D/g, "").replace(/^0/, "62");
const waText = (o: Row) => {
  const name = o.profiles?.full_name?.trim();
  const product = o.groups?.products?.name ?? "layanan";
  const base = `Halo${name ? ` ${name}` : ""}, ini admin pa(un)tungan soal pesanan ${product} (#${o.id.slice(0, 8)}).`;
  if (o.status === "paid") return `${base} Pembayaranmu sudah lunas, aksesmu bisa dibuka di halaman pesanan web pa(un)tungan.`;
  if (o.status === "dp_paid") return `${base} DP-mu sudah terverifikasi. Sisa pelunasannya ${formatRupiah(o.amount - o.paid_amount)}, nanti admin kabari lagi ya.`;
  if (o.status === "awaiting_verification") return `${base} Bukti pembayaranmu sedang admin periksa, mohon ditunggu ya.`;
  return `${base} Pesananmu menunggu pembayaran ${stageLabel(o)} sebesar ${formatRupiah(due(o) + o.unique_code)}. Detailnya ada di halaman pesanan web pa(un)tungan.`;
};

export default function AdminOrders() {
  const [tab, setTab] = useState("awaiting_verification");
  // Baris diikat ke tab-nya, jadi ganti tab otomatis
  // menampilkan status memuat tanpa setState di effect.
  const [rowsState, setRowsState] = useState<{ key: string; rows: Row[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [proofs, setProofs] = useState<Record<string, string>>({});
  const [confirming, setConfirming] = useState<{ id: string; kind: "confirm" | "settle" } | null>(null);
  const [rejecting, setRejecting] = useState<{ id: string; reason: string } | null>(null);

  const rowsKey = tab;
  const rows = rowsState && rowsState.key === rowsKey ? rowsState.rows : null;

  const fetchRows = useCallback(async () => {
    const { data, error } = await createClient()
      .from("orders")
      .select(
        "id, amount, dp_percent, dp_amount, stage, paid_amount, unique_code, status, created_at, proof_path, proof_uploaded_at, profiles(full_name, whatsapp), groups(products(name))"
      )
      .eq("status", tab)
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) return { kind: "error" } as const;
    return { kind: "ok", rows: data as unknown as Row[] } as const;
  }, [tab]);

  const applyRows = useCallback(
    (key: string, result: Awaited<ReturnType<typeof fetchRows>>) => {
      if (result.kind === "error") setError("Gagal memuat pesanan.");
      else setRowsState({ key, rows: result.rows });
    },
    []
  );

  const load = useCallback(async () => {
    applyRows(rowsKey, await fetchRows());
  }, [applyRows, fetchRows, rowsKey]);

  useEffect(() => {
    let cancelled = false;
    fetchRows().then((result) => {
      if (!cancelled) applyRows(rowsKey, result);
    });
    return () => {
      cancelled = true;
    };
  }, [applyRows, fetchRows, rowsKey]);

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
      <p className="border border-amber-300 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950">
        Konfirmasi hanya setelah nominal yang <b>persis sama</b> (termasuk kode unik) terlihat di mutasi rekening atau
        aplikasi merchant. Foto bukti saja belum cukup.
      </p>

      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter status pesanan">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            aria-pressed={tab === t.key}
            onClick={() => {
              setError(null);
              setTab(t.key);
            }}
            className={`inline-flex min-h-11 items-center rounded-md px-4 py-2 text-sm font-extrabold transition active:translate-y-px ${
              tab === t.key ? "bg-[#024524] text-white" : "border border-[#b9ad8f] bg-[#fffdf6] text-[#43534a] hover:border-[#024524] hover:text-[#024524]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800" role="alert">
          <span>{error}</span>
          <button type="button" onClick={load} className="inline-flex min-h-11 items-center rounded-md border border-red-300 bg-white px-4 py-2 font-bold text-red-800 transition hover:border-red-500 active:translate-y-px">Muat lagi</button>
        </div>
      )}
      {rows === null && !error && (
        <div className="mt-6 space-y-3" role="status" aria-label="Memuat pesanan admin">
          {[0, 1, 2].map((i) => <div key={i} className="h-28 animate-pulse border border-[#d8d0bd] bg-[#fffdf6]" />)}
        </div>
      )}
      {rows && rows.length === 0 && <p className="mt-6 border border-dashed border-[#b9ad8f] bg-[#fffdf6] p-6 text-center font-semibold text-[#526258]">Tidak ada pesanan di tab ini.</p>}

      <ul className="mt-5 space-y-4">
        {rows?.map((o) => (
          <li key={o.id} className="border border-[#d8d0bd] border-l-4 border-l-[#83cd11] bg-[#fffdf6] p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-lg font-extrabold text-[#14231b]">{o.groups?.products?.name ?? "Layanan"}</p>
                <p className="mt-1 text-sm font-semibold text-[#43534a]">
                  {o.profiles?.full_name || "Tanpa nama"}
                  {o.profiles?.whatsapp && <>{" · "}{o.profiles.whatsapp}</>}
                </p>
                <p className="mt-1 font-mono text-xs text-[#526258]">
                  #{o.id.slice(0, 8)} · dibuat {fmt(o.created_at)}
                  {o.proof_uploaded_at ? ` · bukti ${fmt(o.proof_uploaded_at)}` : ""}
                </p>
              </div>
              <div className="text-right">
                {o.status === "dp_paid" || o.status === "paid" ? (
                  <>
                    <p className="text-xs font-semibold tabular-nums text-[#526258]">Harga {formatRupiah(o.amount)}</p>
                    <p className="mt-1 font-extrabold tabular-nums text-[#024524]">Dibayar {formatRupiah(o.paid_amount)}</p>
                    {o.status === "dp_paid" && (
                      <p className="mt-1 text-xs font-semibold tabular-nums text-[#526258]">Sisa {formatRupiah(o.amount - o.paid_amount)}</p>
                    )}
                  </>
                ) : (
                  <>
                    <p className="font-mono text-xs font-bold uppercase tracking-wide text-[#526258]">Harus masuk ({stageLabel(o)})</p>
                    <p className="mt-1 text-2xl font-extrabold tabular-nums text-[#024524]">{formatRupiah(due(o) + o.unique_code)}</p>
                    <p className="mt-1 font-mono text-xs font-bold text-[#526258]">kode unik {o.unique_code}</p>
                  </>
                )}
              </div>
            </div>

            {o.proof_path && (
              <div className="mt-3">
                {proofs[o.id] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={proofs[o.id]} alt="Bukti pembayaran" className="max-h-96 border border-[#d8d0bd] bg-white" />
                ) : (
                  <button onClick={() => showProof(o)} className="inline-flex min-h-11 items-center rounded-md border border-[#024524] bg-white px-4 py-2 text-sm font-extrabold text-[#024524] transition hover:bg-[#eef5e4] active:translate-y-px">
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
                  className="inline-flex min-h-11 items-center rounded-md bg-[#024524] px-4 py-2 text-sm font-extrabold text-white transition hover:bg-[#01351c] active:translate-y-px disabled:cursor-not-allowed disabled:bg-[#ddd6c3] disabled:text-[#43534a]"
                >
                  Konfirmasi {stageLabel(o)}
                </button>
              )}
              {o.status === "awaiting_verification" && (
                <button
                  onClick={() => setRejecting({ id: o.id, reason: "" })}
                  disabled={busyId === o.id}
                  className="inline-flex min-h-11 items-center rounded-md border border-red-300 bg-white px-4 py-2 text-sm font-extrabold text-red-800 transition hover:border-red-500 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Tolak bukti
                </button>
              )}
              {o.profiles?.whatsapp && (
                <a
                  href={`https://wa.me/${waNumber(o.profiles.whatsapp)}?text=${encodeURIComponent(waText(o))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center rounded-md border border-[#024524] bg-white px-4 py-2 text-sm font-extrabold text-[#024524] transition hover:bg-[#eef5e4] active:translate-y-px"
                >
                  Chat WhatsApp
                </a>
              )}
              {o.status === "dp_paid" && (
                <button
                  onClick={() => setConfirming({ id: o.id, kind: "settle" })}
                  disabled={busyId === o.id}
                  className="inline-flex min-h-11 items-center rounded-md bg-[#024524] px-4 py-2 text-sm font-extrabold text-white transition hover:bg-[#01351c] active:translate-y-px disabled:cursor-not-allowed disabled:bg-[#ddd6c3] disabled:text-[#43534a]"
                >
                  Minta pelunasan
                </button>
              )}
            </div>

            {rejecting?.id === o.id && (
              <div className="mt-3 flex flex-wrap items-center gap-3 border border-amber-300 bg-amber-50 px-3 py-3 text-sm leading-6 text-amber-950">
                <label className="flex flex-wrap items-center gap-2 font-semibold">
                  Alasan penolakan (akan dilihat pelanggan):
                  <input
                    value={rejecting.reason}
                    onChange={(e) => setRejecting({ id: o.id, reason: e.target.value })}
                    autoFocus
                    className="min-h-11 rounded-md border border-[#b9ad8f] bg-white px-3 py-2 text-sm text-[#14231b] outline-none focus:border-[#024524]"
                  />
                </label>
                <button onClick={() => act(o, "reject", rejecting.reason.trim())} disabled={busyId === o.id || !rejecting.reason.trim()} className="inline-flex min-h-11 items-center rounded-md bg-[#024524] px-4 py-2 font-extrabold text-white transition hover:bg-[#01351c] active:translate-y-px disabled:cursor-not-allowed disabled:bg-[#ddd6c3] disabled:text-[#43534a]">Ya, lanjutkan</button>
                <button onClick={() => setRejecting(null)} className="inline-flex min-h-11 items-center rounded-md border border-[#b9ad8f] bg-white px-4 py-2 font-bold text-[#43534a] transition hover:border-[#024524] active:translate-y-px">Tidak jadi</button>
              </div>
            )}

            {confirming?.id === o.id && (
              <div className="mt-3 flex flex-wrap items-center gap-3 border border-amber-300 bg-amber-50 px-3 py-3 text-sm leading-6 text-amber-950">
                <span>{confirmMessage(o, confirming.kind)} Yakin?</span>
                <button onClick={() => act(o, confirming.kind)} disabled={busyId === o.id} className="inline-flex min-h-11 items-center rounded-md bg-[#024524] px-4 py-2 font-extrabold text-white transition hover:bg-[#01351c] active:translate-y-px disabled:cursor-not-allowed disabled:bg-[#ddd6c3] disabled:text-[#43534a]">Ya, lanjutkan</button>
                <button onClick={() => setConfirming(null)} className="inline-flex min-h-11 items-center rounded-md border border-[#b9ad8f] bg-white px-4 py-2 font-bold text-[#43534a] transition hover:border-[#024524] active:translate-y-px">Tidak jadi</button>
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