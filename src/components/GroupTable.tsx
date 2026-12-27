"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatRupiah } from "@/lib/products";

type Row = { customer: string; dp_percent: number; product: string; price: number; period: string };
type Batch = { id: string; name: string; est_end_date: string | null };
type Group = Batch & { rows: Row[] };

const GROUPS_PER_PAGE = 3;

// Nama grup ditampilkan urut dari 1 sesuai urutan tampilnya, jadi
// grup kosong yang disembunyikan tidak membuat nomornya melompat.
function displayName(name: string, index: number) {
  return /^Grup Patungan \d+$/.test(name) ? `Grup Patungan ${index + 1}` : name;
}

// Campuran produk dari spreadsheet simulasi 120 pelanggan
// (harga katalog sinkron Supabase 27 Desember 2026).
const SIM_MIX: [string, number, number][] = [
  ["Adobe Photoshop", 230000, 12],
  ["LinkedIn Premium Career", 264000, 8],
  ["Claude Code", 227000, 8],
  ["Claude Pro, Max, Ultra", 120000, 20],
  ["ChatGPT Plus", 95000, 20],
  ["Canva", 102000, 12],
  ["Google Gemini", 88000, 12],
  ["Adobe Illustrator", 105000, 8],
  ["Netflix", 54500, 8],
  ["Youtube Premium", 87000, 4],
  ["Capcut Pro", 56000, 8],
];

function simulationGroups(): Group[] {
  const rows: Row[] = [];
  for (const [product, price, count] of SIM_MIX) {
    for (let i = 0; i < count; i++) {
      rows.push({
        customer: `Pelanggan ${String(rows.length + 1).padStart(3, "0")}`,
        dp_percent: 20,
        product,
        price,
        period: "bulan",
      });
    }
  }
  const est = new Date(Date.now() + 31 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  return [1, 2, 3, 4, 5, 6].map((n) => ({
    id: `simulasi-${n}`,
    name: `Grup Patungan ${n}`,
    est_end_date: est,
    rows,
  }));
}

const cell = "border-b border-dashed border-[#cbd5c0] px-3 py-2.5 align-top";

function GroupPanel({ group, index, divider }: { group: Group; index: number; divider: boolean }) {
  const list = group.rows;
  const totalPrice = list.reduce((s, r) => s + r.price, 0);
  const totalPaid = list.reduce((s, r) => s + Math.round((r.price * r.dp_percent) / 100), 0);
  return (
    <article className="relative w-[min(560px,86vw)] flex-none snap-start pl-5 first:pl-0">
      {divider && (
        <span aria-hidden="true" className="absolute bottom-0 left-0 top-14 border-l-2 border-dashed border-[#9fb09a]" />
      )}
      <p className="mb-3 border-b-2 border-[#14231b] pb-3 text-center text-lg font-extrabold tracking-tight text-[#024524]">
        {displayName(group.name, index)}
      </p>
      {list.length === 0 ? (
        <p className="border border-dashed border-[#9fb09a] bg-[#fffdf6] p-6 text-[#43534a]">
          Belum ada pembayaran terverifikasi di grup ini.
        </p>
      ) : (
        <>
          <div className="max-h-[420px] overflow-auto rounded-t-md border border-b-0 border-[#9fb09a] bg-white">
            <table className="w-full min-w-[520px] border-collapse text-[15px] text-[#14231b]">
              <thead className="sticky top-0 z-10">
                <tr className="bg-[#024524] text-left text-sm font-extrabold tracking-tight text-white">
                  <th className={cell}>No</th>
                  <th className={cell}>Pelanggan</th>
                  <th className={cell}>DP</th>
                  <th className={cell}>Jenis produk</th>
                  <th className={`${cell} text-right`}>Harga produk</th>
                </tr>
              </thead>
              <tbody>
                {list.map((r, i) => (
                  <tr key={i}>
                    <td className={`${cell} font-mono text-[#68766d]`}>{i + 1}</td>
                    <td className={`${cell} font-semibold`}>{r.customer}</td>
                    <td className={cell}>
                      <span className="inline-block whitespace-nowrap rounded-full bg-[#eef5e4] px-2.5 py-1 text-xs font-bold text-[#024524]">
                        {r.dp_percent >= 100 ? "Lunas" : `DP ${r.dp_percent}%`}
                      </span>
                    </td>
                    <td className={`${cell} font-semibold`}>{r.product}</td>
                    <td className={`${cell} whitespace-nowrap text-right font-mono font-semibold text-[#024524]`}>
                      {formatRupiah(r.price)}/{r.period === "tahun" ? "tahun" : "bulan"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <dl className="space-y-2 rounded-b-md border border-[#9fb09a] bg-[#eef5e4] px-3 py-3 text-[clamp(10px,3vw,14px)] font-bold text-[#024524]">
            <div className="flex items-baseline justify-between gap-2 whitespace-nowrap">
              <dt>Total harga produk ({list.length} pesanan)</dt>
              <dd className="whitespace-nowrap font-mono font-extrabold">{formatRupiah(totalPrice)}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-2 whitespace-nowrap">
              <dt>Total DP dan pembayaran masuk</dt>
              <dd className="whitespace-nowrap font-mono font-extrabold">{formatRupiah(totalPaid)}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-2 whitespace-nowrap">
              <dt>Estimasi tanggal habis pemakaian</dt>
              <dd className="whitespace-nowrap font-mono font-extrabold">
                {group.est_end_date
                  ? new Date(group.est_end_date + "T00:00:00").toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })
                  : "-"}
              </dd>
            </div>
          </dl>
        </>
      )}
    </article>
  );
}

export default function GroupTable() {
  const [groups, setGroups] = useState<Group[] | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [error, setError] = useState(false);
  const search = useSyncExternalStore(
    () => () => {},
    () => window.location.search,
    () => "",
  );
  const simulation = new URLSearchParams(search).get("simulasi") === "3tabel";
  const simGroups = useMemo(() => (simulation ? simulationGroups() : undefined), [simulation]);
  const shownGroups = simulation ? simGroups : groups;

  // daftar grup yang terbuka dan sudah ada isinya, yang terbaru di
  // depan. Grup kosong tidak ditampilkan. Mode simulasi hanya aktif
  // lewat ?simulasi=3tabel, pengunjung biasa melihat data asli.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("simulasi") === "3tabel") return;
    let cancelled = false;
    (async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("group_batches")
        .select("id, name, est_end_date")
        .eq("status", "open")
        .order("created_at", { ascending: false });
      if (cancelled) return;
      if (error) {
        setError(true);
        return;
      }
      const open = (data ?? []) as Batch[];
      const results = await Promise.all(
        open.map((batch) =>
          supabase
            .from("group_rows")
            .select("customer, dp_percent, product, price, period")
            .eq("batch_id", batch.id)
            .order("seq")
            .limit(1000),
        ),
      );
      if (cancelled) return;
      if (results.some((r) => r.error)) {
        setError(true);
        return;
      }
      setGroups(
        open
          .map((batch, i) => ({ ...batch, rows: (results[i].data ?? []) as Row[] }))
          .filter((g) => g.rows.length > 0),
      );
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const n = shownGroups?.length ?? 0;
  const totalPages = Math.max(1, Math.ceil(n / GROUPS_PER_PAGE));
  const current = Math.min(page, totalPages);
  const start = (current - 1) * GROUPS_PER_PAGE;
  const visible = (shownGroups ?? []).slice(start, start + GROUPS_PER_PAGE);

  return (
    <section id="grup-tersedia" className="mx-auto max-w-6xl scroll-mt-28 px-4 pt-14 sm:pt-16">
      <div>
        <h2 className="text-center text-3xl font-extrabold tracking-tight text-[#14231b] sm:text-4xl">
          Daftar Pesanan{" "}
          <span className="font-extrabold tracking-tight text-[#024524]">
            Pa<span className="text-[#83cd11]">(un)</span>tungan
          </span>
        </h2>
        {simulation && (
          <p className="mx-auto mt-4 w-fit max-w-full rounded-md border border-[#9fb09a] bg-[#fffdf6] px-3 py-2 text-center text-sm font-semibold text-[#43534a]">
            Mode simulasi: 6 tabel contoh, masing-masing 120 pelanggan dari spreadsheet simulasi. Bukan pesanan asli.
          </p>
        )}
      </div>

      {error ? (
        <p className="mt-8 border border-[#e2b8b8] bg-white p-6 font-semibold text-[#8f1d1d]" role="alert">
          Tabel grup belum bisa dimuat. Coba segarkan halaman ini.
        </p>
      ) : shownGroups === undefined ? (
        <p className="mt-8 text-[#43534a]" role="status">Memuat catatan grup...</p>
      ) : n === 0 ? (
        <p className="mt-8 border border-dashed border-[#9fb09a] bg-[#fffdf6] p-6 text-[#43534a]">
          Belum ada grup yang sedang berjalan. Kamu tetap bisa memesan layanan dari katalog.
        </p>
      ) : (
        <div className="mt-8">
          <div className="flex snap-x gap-5 overflow-x-auto pb-3">
            {visible.map((group, i) => (
              <GroupPanel key={group.id} group={group} index={start + i} divider={i > 0} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-sm">
              <button
                onClick={() => setPage(current - 1)}
                disabled={current === 1}
                aria-label="Halaman grup sebelumnya"
                className="flex min-h-11 min-w-11 items-center justify-center rounded-md border border-[#9fb09a] bg-white text-[#024524] transition hover:border-[#024524] hover:bg-[#eef5e4] disabled:opacity-40"
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <span className="font-semibold text-[#43534a]">
                Halaman {current} dari {totalPages}
              </span>
              <button
                onClick={() => setPage(current + 1)}
                disabled={current === totalPages}
                aria-label="Halaman grup berikutnya"
                className="flex min-h-11 min-w-11 items-center justify-center rounded-md border border-[#9fb09a] bg-white text-[#024524] transition hover:border-[#024524] hover:bg-[#eef5e4] disabled:opacity-40"
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
              <select
                value={current}
                onChange={(e) => setPage(Number(e.target.value))}
                aria-label="Pilih halaman grup"
                className="min-h-11 rounded-md border border-[#9fb09a] bg-white px-3 py-2 font-bold text-[#024524] outline-none transition hover:border-[#024524] focus:border-[#024524]"
              >
                {Array.from({ length: totalPages }, (_, p) => {
                  const from = p * GROUPS_PER_PAGE;
                  const to = Math.min(n, from + GROUPS_PER_PAGE);
                  return (
                    <option key={p + 1} value={p + 1}>
                      {displayName(shownGroups[from].name, from)}
                      {to - from > 1 ? ` - ${displayName(shownGroups[to - 1].name, to - 1)}` : ""}
                    </option>
                  );
                })}
              </select>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
