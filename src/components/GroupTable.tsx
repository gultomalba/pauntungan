"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatRupiah } from "@/lib/products";

type Row = { customer: string; dp_percent: number; product: string; price: number; period: string };
type Batch = { id: string; name: string; est_end_date: string | null };

const PAGE = 20;

// Nama grup ditampilkan urut dari 1 sesuai urutan tampilnya, jadi
// grup kosong yang disembunyikan tidak membuat nomornya melompat.
function displayName(name: string, index: number) {
  return /^Grup Patungan \d+$/.test(name) ? `Grup Patungan ${index + 1}` : name;
}

export default function GroupTable() {
  const [batches, setBatches] = useState<Batch[] | undefined>(undefined);
  const [idx, setIdx] = useState(0);
  // Baris dan halaman diikat ke batch-nya, jadi pindah grup otomatis
  // kembali ke halaman 1 dan status memuat tanpa setState di effect.
  const [rowsState, setRowsState] = useState<{ batchId: string; rows: Row[] } | null>(null);
  const [pageState, setPageState] = useState<{ batchId: string; page: number } | null>(null);
  const [error, setError] = useState(false);

  // daftar grup yang terbuka dan sudah ada isinya, yang terbaru di
  // depan. Grup kosong tidak ditampilkan.
  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("group_batches")
        .select("id, name, est_end_date")
        .eq("status", "open")
        .order("created_at", { ascending: false });
      if (error) {
        setError(true);
        return;
      }
      const open = (data ?? []) as Batch[];
      const counts = await Promise.all(
        open.map((batch) =>
          supabase
            .from("group_rows")
            .select("batch_id", { count: "exact", head: true })
            .eq("batch_id", batch.id),
        ),
      );
      if (counts.some((c) => c.error)) {
        setError(true);
        return;
      }
      setBatches(open.filter((_, i) => (counts[i].count ?? 0) > 0));
    })();
  }, []);

  const batch = batches?.[idx];
  const batchId = batch?.id;

  // baris hanya dimuat untuk grup yang sedang dilihat
  useEffect(() => {
    if (!batchId) return;
    let cancelled = false;
    createClient()
      .from("group_rows")
      .select("customer, dp_percent, product, price, period")
      .eq("batch_id", batchId)
      .order("seq")
      .limit(1000)
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) setError(true);
        else setRowsState({ batchId, rows: (data ?? []) as Row[] });
      });
    return () => {
      cancelled = true;
    };
  }, [batchId]);

  const rows = rowsState && rowsState.batchId === batchId ? rowsState.rows : null;
  const page = pageState && pageState.batchId === batchId ? pageState.page : 1;
  const setPage = (next: number) => {
    if (batchId) setPageState({ batchId, page: next });
  };
  const list = rows ?? [];
  const totalPrice = list.reduce((s, r) => s + r.price, 0);
  const totalPaid = list.reduce((s, r) => s + Math.round((r.price * r.dp_percent) / 100), 0);
  const totalPages = Math.max(1, Math.ceil(list.length / PAGE));
  const current = Math.min(page, totalPages);
  const start = (current - 1) * PAGE;
  const visible = list.slice(start, start + PAGE);
  const cell = "border-b border-dashed border-[#cbd5c0] px-3 py-3 align-top";
  const n = batches?.length ?? 0;

  return (
    <section id="grup-tersedia" className="mx-auto max-w-6xl scroll-mt-28 px-4 pt-14 sm:pt-16">
      <div>
        <h2 className="text-center text-3xl font-extrabold tracking-tight text-[#14231b] sm:text-4xl">
          Daftar Pesanan{" "}
          <span className="font-extrabold tracking-tight text-[#024524]">
            Pa<span className="text-[#83cd11]">(un)</span>tungan
          </span>
        </h2>
      </div>

      {error ? (
        <p className="mt-8 border border-[#e2b8b8] bg-white p-6 font-semibold text-[#8f1d1d]" role="alert">
          Tabel grup belum bisa dimuat. Coba segarkan halaman ini.
        </p>
      ) : batches === undefined ? (
        <p className="mt-8 text-[#43534a]" role="status">Memuat catatan grup...</p>
      ) : n === 0 ? (
        <p className="mt-8 border border-dashed border-[#9fb09a] bg-[#fffdf6] p-6 text-[#43534a]">
          Belum ada grup yang sedang berjalan. Kamu tetap bisa memesan layanan dari katalog.
        </p>
      ) : (
        <div className="mt-8">
          <p className="mb-3 border-b-2 border-[#14231b] pb-3 text-center text-lg font-extrabold tracking-tight text-[#024524]">{batch ? displayName(batch.name, idx) : ""}</p>

          {rows === null ? (
            <p className="text-[#43534a]" role="status">Memuat pembayaran grup...</p>
          ) : list.length === 0 ? (
            <p className="border border-dashed border-[#9fb09a] bg-[#fffdf6] p-6 text-[#43534a]">
              Belum ada pembayaran terverifikasi di grup ini.
            </p>
          ) : (
            <>
              <div className="overflow-x-auto rounded-md border border-[#9fb09a] bg-white">
                <table className="w-full min-w-[640px] border-collapse text-[15px] text-[#14231b]">
                  <thead>
                    <tr className="bg-[#024524] text-left text-sm font-extrabold tracking-tight text-white">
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
                        <td className={`${cell} font-mono text-[#68766d]`}>{start + i + 1}</td>
                        <td className={`${cell} font-semibold`}>{r.customer}</td>
                        <td className={cell}>
                          <span className="inline-block whitespace-nowrap rounded-full bg-[#eef5e4] px-2.5 py-1 text-xs font-bold text-[#024524]">
                            {r.dp_percent >= 100 ? "Lunas" : `DP ${r.dp_percent}%`}
                          </span>
                        </td>
                        <td className={`${cell} font-semibold`}>{r.product}</td>
                        <td className={`${cell} text-right font-mono font-semibold text-[#024524]`}>
                          {formatRupiah(r.price)}/{r.period === "tahun" ? "tahun" : "bulan"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="border-t-2 border-[#024524] bg-[#eef5e4] font-bold text-[#024524]">
                    <tr>
                      <td colSpan={4} className={cell}>Total harga produk ({list.length} pesanan)</td>
                      <td className={`${cell} text-right font-mono font-extrabold`}>{formatRupiah(totalPrice)}</td>
                    </tr>
                    <tr>
                      <td colSpan={4} className={cell}>Total DP dan pembayaran masuk</td>
                      <td className={`${cell} text-right font-mono font-extrabold`}>{formatRupiah(totalPaid)}</td>
                    </tr>
                    <tr>
                      <td colSpan={4} className={cell}>Estimasi tanggal habis pemakaian</td>
                      <td className={`${cell} text-right font-mono font-extrabold`}>
                        {batch?.est_end_date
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
                <div className="mt-5 flex items-center justify-end gap-3 text-sm">
                  <button
                    onClick={() => setPage(current - 1)}
                    disabled={current === 1}
                    aria-label="Halaman sebelumnya"
                    className="flex min-h-11 min-w-11 items-center justify-center rounded-md border border-[#9fb09a] bg-white text-[#024524] transition hover:border-[#024524] hover:bg-[#eef5e4] disabled:opacity-40"
                  >
                    <ChevronLeft size={18} aria-hidden="true" />
                  </button>
                  <span className="font-mono text-[#43534a]">
                    {current} / {totalPages}
                  </span>
                  <button
                    onClick={() => setPage(current + 1)}
                    disabled={current === totalPages}
                    aria-label="Halaman berikutnya"
                    className="flex min-h-11 min-w-11 items-center justify-center rounded-md border border-[#9fb09a] bg-white text-[#024524] transition hover:border-[#024524] hover:bg-[#eef5e4] disabled:opacity-40"
                  >
                    <ChevronRight size={18} aria-hidden="true" />
                  </button>
                </div>
              )}
            </>
          )}

          {n > 1 && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-sm">
              <button
                onClick={() => setIdx(idx - 1)}
                disabled={idx === 0}
                aria-label="Grup sebelumnya"
                className="flex min-h-11 min-w-11 items-center justify-center rounded-md border border-[#9fb09a] bg-white text-[#024524] transition hover:border-[#024524] hover:bg-[#eef5e4] disabled:opacity-40"
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <span className="font-semibold text-[#43534a]">
                Grup {idx + 1} dari {n}
              </span>
              <button
                onClick={() => setIdx(idx + 1)}
                disabled={idx === n - 1}
                aria-label="Grup berikutnya"
                className="flex min-h-11 min-w-11 items-center justify-center rounded-md border border-[#9fb09a] bg-white text-[#024524] transition hover:border-[#024524] hover:bg-[#eef5e4] disabled:opacity-40"
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
              <select
                value={idx}
                onChange={(e) => setIdx(Number(e.target.value))}
                aria-label="Pilih grup"
                className="min-h-11 rounded-md border border-[#9fb09a] bg-white px-3 py-2 font-bold text-[#024524] outline-none transition hover:border-[#024524] focus:border-[#024524]"
              >
                {batches.map((b, i) => (
                  <option key={b.id} value={i}>
                    {displayName(b.name, i)}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}
    </section>
  );
}