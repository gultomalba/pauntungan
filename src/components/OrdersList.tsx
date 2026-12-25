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
  pending: { text: "Menunggu pembayaran", cls: "bg-amber-100 text-amber-950" },
  awaiting_verification: { text: "Menunggu verifikasi", cls: "bg-[#f1ead9] text-[#5c4a12]" },
  dp_paid: { text: "DP terverifikasi", cls: "bg-[#d9e8c7] text-[#024524]" },
  paid: { text: "Lunas", cls: "bg-[#024524] text-white" },
  cancelled: { text: "Dibatalkan", cls: "bg-[#ddd6c3] text-[#43534a]" },
  refunded: { text: "Dikembalikan", cls: "bg-[#e7dfca] text-[#5c4a12]" },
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

  // Ambil data tanpa menyentuh state: effect dan tombol muat ulang
  // sama-sama memakai hasil ini, state hanya diubah setelah data tiba.
  const fetchOrders = useCallback(async () => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { kind: "redirect" } as const;
    const { data, error } = await supabase
      .from("orders")
      .select("id, amount, dp_percent, stage, paid_amount, status, created_at, groups(products(name))")
      .order("created_at", { ascending: false });
    if (error) return { kind: "error" } as const;
    const orders = data as unknown as Row[];
    // Status akses (tanpa rahasia) untuk pesanan lunas. Bila RPC belum
    // terpasang di database, pesanan tetap tampil sebagai "disiapkan".
    const paid = orders.filter((o) => o.status === "paid");
    const entries = await Promise.all(
      paid.map(async (o) => {
        const { data: status } = await supabase.rpc("get_my_access_status", { p_order_id: o.id });
        return [o.id, status as MyAccessStatus | null] as const;
      })
    );
    return {
      kind: "ok",
      orders,
      access: Object.fromEntries(
        entries.filter(([, s]) => s !== null)
      ) as Record<string, MyAccessStatus>,
    } as const;
  }, []);

  const applyOrders = useCallback(
    (result: Awaited<ReturnType<typeof fetchOrders>>) => {
      if (result.kind === "redirect") {
        router.push("/masuk");
        return;
      }
      if (result.kind === "error") {
        setError("Gagal memuat pesanan.");
        return;
      }
      setRows(result.orders);
      setAccessByOrder(result.access);
    },
    [router]
  );

  const load = useCallback(async () => {
    applyOrders(await fetchOrders());
  }, [applyOrders, fetchOrders]);

  useEffect(() => {
    let cancelled = false;
    fetchOrders().then((result) => {
      if (!cancelled) applyOrders(result);
    });
    return () => {
      cancelled = true;
    };
  }, [applyOrders, fetchOrders]);

  async function cancel(id: string) {
    setConfirmCancelId(null);
    setBusyId(id);
    setError(null);
    const { error } = await createClient().rpc("cancel_order", { p_order_id: id });
    if (error) setError(error.message);
    await load();
    setBusyId(null);
  }

  if (rows === null && !error) return (
    <div aria-label="Memuat pesanan" role="status">
      <div className="h-9 w-48 animate-pulse bg-[#e7dfca]" />
      <div className="mt-6 space-y-3">
        {[0, 1, 2].map((i) => <div key={i} className="h-24 animate-pulse border border-[#d8d0bd] bg-[#fffdf6]" />)}
      </div>
    </div>
  );

  return (
    <div>
      <p className="font-mono text-xs font-bold uppercase tracking-wide text-[#526258]">Catatan patunganmu</p>
      <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#14231b]">Pesanan saya</h1>
      <p className="mt-2 text-sm leading-6 text-[#526258]">Bayar pesanan yang menunggu, lalu buka akses dari sini setelah pembayaran lunas.</p>
      {error && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800" role="alert">
          <span>{error}</span>
          <button type="button" onClick={load} className="inline-flex min-h-11 items-center rounded-md border border-red-300 bg-white px-4 py-2 font-bold text-red-800 transition hover:border-red-500 active:translate-y-px">Muat lagi</button>
        </div>
      )}

      {rows && rows.length === 0 && (
        <div className="mt-6 border border-dashed border-[#b9ad8f] bg-[#fffdf6] p-8 text-center">
          <p className="text-lg font-extrabold text-[#14231b]">Belum ada pesanan.</p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#526258]">Pilih layanan dari katalog, pesan satu kursi, lalu bayar DP 20% atau lunas lewat QRIS.</p>
          <Link href="/#katalog" className="mt-5 inline-flex min-h-11 items-center rounded-md bg-[#024524] px-5 py-2.5 font-extrabold text-white transition hover:bg-[#01351c] active:translate-y-px">
            Pilih layanan
          </Link>
        </div>
      )}

      <ul className="mt-6 space-y-3">
        {rows?.map((o) => {
          const info = statusInfo[o.status] ?? { text: o.status, cls: "bg-[#ddd6c3] text-[#43534a]" };
          const access = accessByOrder[o.id];
          return (
            <li key={o.id} className="flex flex-wrap items-center justify-between gap-x-5 gap-y-4 border border-[#d8d0bd] border-l-4 border-l-[#83cd11] bg-[#fffdf6] p-4 sm:p-5">
              <div>
                <p className="font-extrabold text-[#14231b]">{o.groups?.products?.name ?? "Layanan"}</p>
                <p className="mt-1 font-mono text-xs text-[#526258]">
                  {new Date(o.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}
                </p>
              </div>
              <div className="text-right">
                <p className="font-extrabold tabular-nums text-[#024524]">{formatRupiah(o.amount)}</p>
                {o.paid_amount > 0 && o.paid_amount < o.amount && (
                  <p className="mt-1 text-xs font-semibold tabular-nums text-[#526258]">dibayar {formatRupiah(o.paid_amount)}</p>
                )}
              </div>
              <span className={`inline-flex min-h-8 items-center px-2.5 py-1 text-xs font-extrabold ${info.cls}`}>{info.text}</span>
              <div className="flex flex-wrap items-center gap-2">
                {o.status === "pending" && (
                  <Link href={`/pesanan/${o.id}/bayar`} className="inline-flex min-h-11 items-center rounded-md bg-[#024524] px-4 py-2 text-sm font-extrabold text-white transition hover:bg-[#01351c] active:translate-y-px">
                    {payLabel(o)}
                  </Link>
                )}
                {(o.status === "awaiting_verification" || o.status === "dp_paid") && (
                  <Link href={`/pesanan/${o.id}/bayar`} className="inline-flex min-h-11 items-center rounded-md border border-[#024524] bg-white px-4 py-2 text-sm font-extrabold text-[#024524] transition hover:bg-[#eef5e4] active:translate-y-px">
                    Lihat pembayaran
                  </Link>
                )}
                {o.status === "paid" &&
                  (access?.state === "active" && access.expires_at ? (
                    <span className="text-right">
                      <Link
                        href={`/pesanan/${o.id}/akses`}
                        className="inline-flex min-h-11 items-center rounded-md bg-[#024524] px-4 py-2 text-sm font-extrabold text-white transition hover:bg-[#01351c] active:translate-y-px"
                      >
                        Lihat akses
                      </Link>
                      <span className="mt-1 block text-xs font-semibold text-[#526258]">
                        s.d. {fmtDate(access.expires_at)} ({remainingLabel(access.expires_at)})
                      </span>
                    </span>
                  ) : access?.state === "expired" ? (
                    <span className="inline-flex min-h-11 items-center text-sm font-semibold text-[#526258]">Akses sudah berakhir</span>
                  ) : access?.state === "revoked" ? (
                    <Link href={`/pesanan/${o.id}/akses`} className="inline-flex min-h-11 items-center rounded-md border border-red-300 bg-white px-4 py-2 text-sm font-extrabold text-red-800 transition hover:border-red-500 active:translate-y-px">
                      Akses dicabut
                    </Link>
                  ) : (
                    <span className="inline-flex min-h-11 items-center text-sm font-semibold text-[#526258]">Akses sedang disiapkan</span>
                  ))}
                {o.status === "pending" && o.stage === "dp" &&
                  (confirmCancelId === o.id ? (
                    <span className="flex flex-wrap items-center gap-2 border border-red-200 bg-red-50 px-3 py-2 text-sm">
                      <span className="font-semibold text-red-900">Batalkan pesanan ini?</span>
                      <button onClick={() => cancel(o.id)} disabled={busyId === o.id} className="inline-flex min-h-11 items-center rounded-md bg-red-700 px-4 py-2 font-extrabold text-white transition hover:bg-red-800 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50">Ya, batalkan</button>
                      <button onClick={() => setConfirmCancelId(null)} className="inline-flex min-h-11 items-center rounded-md border border-[#b9ad8f] bg-white px-4 py-2 font-bold text-[#43534a] transition hover:border-[#024524] active:translate-y-px">Tidak jadi</button>
                    </span>
                  ) : (
                    <button
                      onClick={() => setConfirmCancelId(o.id)}
                      disabled={busyId === o.id}
                      className="inline-flex min-h-11 items-center rounded-md border border-red-300 bg-white px-4 py-2 text-sm font-extrabold text-red-800 transition hover:border-red-500 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50"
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