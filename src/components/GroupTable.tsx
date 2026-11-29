"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatRupiah } from "@/lib/products";

type Row = { customer: string; dp_percent: number; product: string; price: number; period: string };
type Batch = { id: string; name: string; est_end_date: string | null };

const PAGE = 20;

export default function GroupTable() {
  const [batch, setBatch] = useState<Batch | null | undefined>(undefined);
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const supabase = createClient();
    (async () => {
      const { data: b, error: e1 } = await supabase
        .from("group_batches")
        .select("id, name, est_end_date")
        .eq("status", "open")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (e1) {
        setError(true);
        return;
      }
      if (!b) {
        setBatch(null);
        return;
      }
      const { data: r, error: e2 } = await supabase
        .from("group_rows")
        .select("customer, dp_percent, product, price, period")
        .eq("batch_id", b.id)
        .order("seq")
        .limit(1000);
      if (e2) {
        setError(true);
        return;
      }
      setRows((r ?? []) as Row[]);
      setBatch(b as Batch);
    })();
  }, []);

  const totalPrice = rows.reduce((s, r) => s + r.price, 0);
  const totalPaid = rows.reduce((s, r) => s + Math.round((r.price * r.dp_percent) / 100), 0);
  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE));
  const current = Math.min(page, totalPages);
  const start = (current - 1) * PAGE;
  const visible = rows.slice(start, start + PAGE);
  const cell = "border border-slate-300 px-3 py-2";

  return (
    <section id="grup-tersedia" className="mx-auto max-w-5xl px-4 pt-14">
      <h2 className="text-center text-2xl font-bold text-slate-900">Grup Patungan Tersedia</h2>
      <p className="mt-1 text-center text-sm text-slate-500">
        Daftar pembayaran yang sudah terverifikasi di grup yang sedang berjalan.
      </p>

      {error ? (
        <p className="mt-8 text-center text-red-600">Gagal memuat tabel grup.</p>
      ) : batch === undefined ? (
        <p className="mt-8 text-center text-slate-500">Memuat...</p>
      ) : batch === null || rows.length === 0 ? (
        <p className="mt-8 rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
          Belum ada pembayaran terverifikasi di grup yang sedang berjalan.
        </p>
      ) : (
        <div className="mt-8">
          <p className="mb-2 text-sm font-semibold text-slate-700">{batch.name}</p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse bg-white text-sm">
              <thead>
                <tr className="bg-slate-100 text-left">
                  <th className={cell}>No</th>
                  <th className={cell}>Pelanggan</th>
                  <th className={cell}>DP</th>
                  <th className={cell}>Jenis produk</th>
                  <th className={`${cell} text-right`}>Harga produk</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((r, i) => (
                  <tr key={start + i}>
                    <td className={cell}>{start + i + 1}</td>
                    <td className={cell}>{r.customer}</td>
                    <td className={cell}>{r.dp_percent >= 100 ? "Lunas" : `DP ${r.dp_percent}%`}</td>
                    <td className={cell}>{r.product}</td>
                    <td className={`${cell} text-right`}>
                      {formatRupiah(r.price)}/{r.period === "tahun" ? "tahun" : "bulan"}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="font-semibold">
                <tr>
                  <td colSpan={4} className={cell}>TOTAL HARGA PRODUK ({rows.length} pesanan)</td>
                  <td className={`${cell} text-right`}>{formatRupiah(totalPrice)}</td>
                </tr>
                <tr>
                  <td colSpan={4} className={cell}>TOTAL DP / PEMBAYARAN MASUK</td>
                  <td className={`${cell} text-right`}>{formatRupiah(totalPaid)}</td>
                </tr>
                <tr>
                  <td colSpan={4} className={cell}>ESTIMASI TANGGAL HABIS PEMAKAIAN</td>
                  <td className={`${cell} text-right`}>
                    {batch.est_end_date
                      ? new Date(batch.est_end_date + "T00:00:00").toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })
                      : "-"}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="mt-4 flex items-center justify-center gap-2 text-sm">
              <button
                onClick={() => setPage(current - 1)}
                disabled={current === 1}
                aria-label="Sebelumnya"
                className="rounded border border-slate-300 p-1.5 disabled:opacity-40"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="text-slate-600">
                Halaman {current} dari {totalPages}
              </span>
              <button
                onClick={() => setPage(current + 1)}
                disabled={current === totalPages}
                aria-label="Berikutnya"
                className="rounded border border-slate-300 p-1.5 disabled:opacity-40"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}