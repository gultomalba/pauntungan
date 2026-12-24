"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { formatRupiah } from "@/lib/products";
import { fmtDate, remainingLabel, type MyAccessStatus } from "@/lib/access";

type Row = {
  id: string;
  amount: number;
  dp_percent: number;
  stage: "dp" | "settlement";
  paid_amount: number;
  status: string;
  created_at: string;
  groups: { products: { name: string } | null } | null;
};

const statusInfo: Record<string, { text: string; cls: string }> = {
  pending: { text: "Menunggu pembayaran", cls: "bg-amber-100 text-amber-700" },
  awaiting_verification: { text: "Menunggu verifikasi", cls: "bg-sky-100 text-sky-700" },
  dp_paid: { text: "DP terverifikasi", cls: "bg-emerald-100 text-emerald-700" },
  paid: { text: "Lunas", cls: "bg-emerald-100 text-emerald-700" },
  cancelled: { text: "Dibatalkan", cls: "bg-slate-200 text-slate-600" },
  refunded: { text: "Dikembalikan", cls: "bg-violet-100 text-violet-700" },
};

function payLabel(o: Row) {
  if (o.stage === "settlement") return "Bayar pelunasan";
  return o.dp_percent === 100 ? "Bayar lunas" : "Bayar DP";
}

export default function OrdersList() {
  const router = useRouter();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [accessByOrder, setAccessByOrder] = useState<Record<string, MyAccessStatus>>({});
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      router.push("/masuk");
      return;
    }
    const { data, error } = await supabase
      .from("orders")
      .select("id, amount, dp_percent, stage, paid_amount, status, created_at, groups(products(name))")
      .order("created_at", { ascending: false });
    if (error) {
      setError("Gagal memuat pesanan.");
      return;
    }
    const orders = data as unknown as Row[];
    setRows(orders);
    // Status akses (tanpa rahasia) untuk pesanan lunas. Bila RPC belum
    // terpasang di database, pesanan tetap tampil sebagai "disiapkan".
    const paid = orders.filter((o) => o.status === "paid");
    const entries = await Promise.all(
      paid.map(async (o) => {
        const { data: status } = await supabase.rpc("get_my_access_status", { p_order_id: o.id });
        return [o.id, status as MyAccessStatus | null] as const;
      })
    );
    setAccessByOrder(
      Object.fromEntries(entries.filter(([, s]) => s !== null)) as Record<string, MyAccessStatus>
    );
  }, [router]);

  useEffect(() => {
    load();
  }, [load]);

  async function cancel(id: string) {
    setConfirmCancelId(null);
    setBusyId(id);
    setError(null);
    const { error } = await createClient().rpc("cancel_order", { p_order_id: id });
    if (error) setError(error.message);
    await load();
    setBusyId(null);
  }

  if (rows === null && !error) return <p className="text-slate-500">Memuat pesanan...</p>;

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-slate-900">Pesanan saya</h1>
      {error && <p className="mt-4 rounded bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      {rows && rows.length === 0 && (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-slate-600">Belum ada pesanan.</p>
          <Link href="/#katalog" className="mt-3 inline-block font-semibold text-emerald-700 hover:underline">
            Pilih layanan
          </Link>
        </div>
      )}

      <ul className="mt-6 space-y-3">
        {rows?.map((o) => {
          const info = statusInfo[o.status] ?? { text: o.status, cls: "bg-slate-200 text-slate-600" };
          const access = accessByOrder[o.id];
          return (
            <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <div>
                <p className="font-semibold text-slate-900">{o.groups?.products?.name ?? "Layanan"}</p>
                <p className="text-xs text-slate-500">
                  {new Date(o.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold text-slate-900">{formatRupiah(o.amount)}</p>
                {o.paid_amount > 0 && o.paid_amount < o.amount && (
                  <p className="text-xs text-slate-500">dibayar {formatRupiah(o.paid_amount)}</p>
                )}
              </div>
              <span className={`rounded px-2 py-1 text-xs font-semibold ${info.cls}`}>{info.text}</span>
              <div className="flex gap-3">
                {o.status === "pending" && (
                  <Link href={`/pesanan/${o.id}/bayar`} className="text-sm font-semibold text-emerald-700 hover:underline">
                    {payLabel(o)}
                  </Link>
                )}
                {(o.status === "awaiting_verification" || o.status === "dp_paid") && (
                  <Link href={`/pesanan/${o.id}/bayar`} className="text-sm font-semibold text-emerald-700 hover:underline">
                    Lihat
                  </Link>
                )}
                {o.status === "paid" &&
                  (access?.state === "active" && access.expires_at ? (
                    <span className="text-right">
                      <Link
                        href={`/pesanan/${o.id}/akses`}
                        className="text-sm font-semibold text-emerald-700 hover:underline"
                      >
                        Lihat akses
                      </Link>
                      <span className="block text-xs text-slate-500">
                        s.d. {fmtDate(access.expires_at)} ({remainingLabel(access.expires_at)})
                      </span>
                    </span>
                  ) : access?.state === "expired" ? (
                    <span className="text-sm text-slate-500">Akses sudah berakhir</span>
                  ) : access?.state === "revoked" ? (
                    <Link href={`/pesanan/${o.id}/akses`} className="text-sm font-semibold text-red-600 hover:underline">
                      Akses dicabut
                    </Link>
                  ) : (
                    <span className="text-sm text-slate-500">Akses sedang disiapkan</span>
                  ))}
                {o.status === "pending" && o.stage === "dp" &&
                  (confirmCancelId === o.id ? (
                    <span className="flex items-center gap-2 text-sm">
                      <span className="text-slate-600">Batalkan pesanan ini? Yakin?</span>
                      <button onClick={() => cancel(o.id)} disabled={busyId === o.id} className="font-semibold text-red-600 hover:underline disabled:opacity-50">Ya</button>
                      <button onClick={() => setConfirmCancelId(null)} className="font-semibold text-slate-600 hover:underline">Batal</button>
                    </span>
                  ) : (
                    <button
                      onClick={() => setConfirmCancelId(o.id)}
                      disabled={busyId === o.id}
                      className="text-sm font-semibold text-red-600 hover:underline disabled:opacity-50"
                    >
                      {busyId === o.id ? "Membatalkan..." : "Batalkan"}
                    </button>
                  ))}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}