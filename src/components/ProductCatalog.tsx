"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  formatRupiah,
  sortCatalogProducts,
  type Product,
} from "@/lib/products";
import ProductLogo from "@/components/ProductLogo";

// 3 baris di semua ukuran layar: desktop 4 kolom (12 produk),
// hape 2 kolom (6 produk)
const PAGE_SIZE_DESKTOP = 12;
const PAGE_SIZE_MOBILE = 6;

export default function ProductCatalog({
  initialQuery = "",
  initialItems,
  initialTotal,
}: {
  initialQuery?: string;
  // Halaman pertama katalog dari server, supaya beranda tidak kosong
  // di HTML awal. undefined berarti client mengambil sendiri.
  initialItems?: Product[];
  initialTotal?: number;
}) {
  const [items, setItems] = useState<Product[]>(initialItems ?? []);
  const [total, setTotal] = useState(initialTotal ?? 0);
  const [loading, setLoading] = useState(initialItems === undefined);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState(initialQuery);
  const [search, setSearch] = useState(initialQuery.trim());
  const [page, setPage] = useState(1);
  const [pageInput, setPageInput] = useState("1");
  const [reloadKey, setReloadKey] = useState(0);
  const [pageSize, setPageSize] = useState(PAGE_SIZE_DESKTOP);

  // jumlah produk per halaman mengikuti lebar layar
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const apply = () => {
      setPageSize(mq.matches ? PAGE_SIZE_MOBILE : PAGE_SIZE_DESKTOP);
      setPage(1);
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  // kotak nomor halaman mengikuti halaman aktif, termasuk saat
  // pencarian mengembalikan katalog ke halaman pertama
  const [prevPage, setPrevPage] = useState(page);
  if (prevPage !== page) {
    setPrevPage(page);
    setPageInput(String(page));
  }

  // kata kunci dari pencarian header (?q=...) menggantikan isi kotak cari katalog
  const [prevInitialQuery, setPrevInitialQuery] = useState(initialQuery);
  if (prevInitialQuery !== initialQuery) {
    setPrevInitialQuery(initialQuery);
    setQuery(initialQuery);
  }

  // tunda pencarian 300 ms supaya tidak query di setiap ketikan
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(query.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  // Data server sudah halaman pertama untuk pencarian awal, jadi
  // pengambilan pertama di browser dilewati. Pencarian dan paginasi
  // berikutnya tetap mengambil data seperti biasa.
  const skipInitialFetch = useRef(initialItems !== undefined);
  // Hasil urutan katalog per kata kunci disimpan supaya pindah halaman
  // tidak mengambil ulang semua produk.
  const catalogCache = useRef(new Map<string, Product[]>());
  const lastReloadKey = useRef(reloadKey);

  useEffect(() => {
    if (
      skipInitialFetch.current &&
      page === 1 &&
      reloadKey === 0 &&
      pageSize === PAGE_SIZE_DESKTOP &&
      search === initialQuery.trim()
    ) {
      skipInitialFetch.current = false;
      return;
    }
    skipInitialFetch.current = false;
    if (lastReloadKey.current !== reloadKey) {
      lastReloadKey.current = reloadKey;
      catalogCache.current.clear();
    }
    let cancelled = false;
    (async () => {
      const cached = catalogCache.current.get(search);
      if (cached) {
        const from = (page - 1) * pageSize;
        setItems(cached.slice(from, from + pageSize));
        setTotal(cached.length);
        setError(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      // Urutan katalog ditentukan di kode (Populer, berlogo, lalu
      // termurah), jadi semua produk yang cocok diambil dulu, diurutkan,
      // baru dipotong per halaman.
      const all: Product[] = [];
      for (let from = 0; ; from += 1000) {
        let q = createClient()
          .from("products")
          .select(
            "id, slug, name, price_per_seat, period, badge, logo_url, is_popular",
          )
          .eq("is_active", true)
          .order("name")
          .range(from, from + 999);
        if (search)
          q = q.ilike("name", `%${search.replace(/[%_\\]/g, " ")}%`);
        const { data, error } = await q;
        if (cancelled) return;
        if (error) {
          setError("Daftar layanan belum bisa dimuat.");
          setLoading(false);
          return;
        }
        all.push(...((data ?? []) as Product[]));
        if (!data || data.length < 1000) break;
      }
      const sorted = sortCatalogProducts(all);
      catalogCache.current.set(search, sorted);
      const from = (page - 1) * pageSize;
      setItems(sorted.slice(from, from + pageSize));
      setTotal(sorted.length);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [page, pageSize, search, reloadKey, initialQuery]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  function goToPage(target: number) {
    const next = Math.min(Math.max(1, target), totalPages);
    setPage(next);
    setPageInput(String(next));
    document
      .getElementById("katalog")
      ?.scrollIntoView({ behavior: "smooth" });
  }

  function submitPageInput(e: React.FormEvent) {
    e.preventDefault();
    const target = Number.parseInt(pageInput, 10);
    if (Number.isNaN(target)) {
      setPageInput(String(page));
      return;
    }
    goToPage(target);
  }

  return (
    <section id="katalog" className="mx-auto max-w-6xl scroll-mt-28 px-4 py-14 sm:py-16">
      <div className="border-b-2 border-[#14231b] pb-7">
        <h2 className="text-center text-3xl font-extrabold tracking-tight text-[#14231b] sm:text-4xl">
          Pilih produk di{" "}
          <span className="font-extrabold tracking-tight text-[#024524]">
            pa<span className="text-[#83cd11]">(un)</span>tungan
          </span>
        </h2>

        <div className="mx-auto mt-6 w-full max-w-[420px]">
          <div className="flex items-center gap-2 rounded-md border border-[#9fb09a] bg-white px-3 focus-within:border-[#024524]">
            <Search size={18} aria-hidden="true" className="shrink-0 text-[#526258]" />
            <input
              id="cari-katalog"
              type="search"
              aria-label="Cari nama layanan"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Netflix, Spotify, ChatGPT"
              className="min-h-12 w-full text-sm text-[#14231b] outline-none placeholder:text-[#68766d]"
            />
          </div>
        </div>
      </div>

      {error ? (
        <div className="mt-10 border border-[#e2b8b8] bg-white p-6" role="alert">
          <p className="font-bold text-[#8f1d1d]">{error}</p>
          <p className="mt-1 text-sm leading-6 text-[#43534a]">
            Periksa koneksimu, lalu coba muat lagi katalognya.
          </p>
          <button
            type="button"
            onClick={() => setReloadKey((value) => value + 1)}
            className="mt-4 min-h-11 rounded-md bg-[#024524] px-5 py-2 font-bold text-white transition hover:bg-[#063d25] active:translate-y-px"
          >
            Muat lagi katalog
          </button>
        </div>
      ) : loading && items.length === 0 ? (
        <p className="mt-10 text-[#43534a]" role="status">
          Memuat daftar layanan...
        </p>
      ) : items.length === 0 ? (
        <div className="mt-10 border border-dashed border-[#9fb09a] bg-[#fffdf6] p-6">
          <p className="font-bold text-[#14231b]">Tidak ada layanan dengan nama itu.</p>
          <p className="mt-1 text-sm leading-6 text-[#43534a]">
            Coba kata yang lebih pendek, atau tampilkan lagi semua layanan.
          </p>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="mt-4 min-h-11 rounded-md border border-[#024524] px-5 py-2 font-bold text-[#024524] transition hover:bg-[#eef5e4] active:translate-y-px"
          >
            Tampilkan semua layanan
          </button>
        </div>
      ) : (
        <div
          className={`mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 ${loading ? "opacity-60" : ""}`}
          aria-busy={loading}
        >
          {items.slice(0, pageSize).map((p) => (
            <Link
              key={p.id}
              href={`/patungan/${p.slug}`}
              className="group border border-[#d8d0bd] bg-[#fffdf6] p-3 transition hover:-translate-y-0.5 hover:border-[#024524] hover:shadow-[5px_5px_0_#d9e8c7] active:translate-y-0"
            >
              <div className="relative">
                {p.badge === "Populer" && (
                  <span className="absolute left-2 top-2 z-10 bg-[#83cd11] px-2 py-1 text-[11px] font-extrabold text-[#14231b]">
                    Populer
                  </span>
                )}
                <ProductLogo name={p.name} logoUrl={p.logo_url} />
              </div>
              <p className="mt-4 min-h-10 text-sm font-bold leading-5 text-[#14231b] group-hover:text-[#024524]">
                {p.name}
              </p>
              <p className="mt-2 border-t border-dashed border-[#cbd5c0] pt-3 text-sm font-extrabold tabular-nums text-[#024524]">
                {formatRupiah(p.price_per_seat)}
                <span className="font-sans text-xs font-medium text-[#526258]">
                  {" "}/ orang / {p.period === "tahun" ? "tahun" : "bulan"}
                </span>
              </p>
            </Link>
          ))}
        </div>
      )}

      {!error && (
        <div className="mt-10 grid items-center justify-items-center gap-4 border-t border-[#d8d0bd] pt-5 text-sm lg:grid-cols-[1fr_auto_1fr]">
          <p className="font-mono text-[#526258] lg:justify-self-start">
            Tersedia {total} produk
          </p>
          <div className="flex items-center justify-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => goToPage(page - 1)}
              disabled={page === 1 || loading}
              aria-label="Halaman sebelumnya"
              className="flex min-h-11 min-w-11 items-center justify-center rounded-md border border-[#9fb09a] bg-white text-[#14231b] transition hover:border-[#024524] disabled:opacity-40"
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <form
              onSubmit={submitPageInput}
              className="flex items-center gap-2"
            >
              <label htmlFor="halaman-katalog" className="sr-only">
                Pilih halaman katalog
              </label>
              <input
                id="halaman-katalog"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={pageInput}
                onChange={(e) =>
                  setPageInput(e.target.value.replace(/[^0-9]/g, ""))
                }
                onFocus={(e) => e.target.select()}
                disabled={loading}
                aria-label={`Halaman katalog, dari 1 sampai ${totalPages}`}
                className="min-h-11 w-16 rounded-md border border-[#9fb09a] bg-white px-2 text-center font-mono text-[#14231b] outline-none transition focus:border-[#024524] disabled:opacity-40"
              />
              <span className="font-mono text-[#43534a]">/ {totalPages}</span>
              <button
                type="submit"
                disabled={loading}
                className="min-h-11 rounded-md bg-[#024524] px-4 font-bold text-white transition hover:bg-[#063d25] active:translate-y-px disabled:opacity-40"
              >
                Pindah
              </button>
            </form>
            <button
              type="button"
              onClick={() => goToPage(page + 1)}
              disabled={page >= totalPages || loading}
              aria-label="Halaman berikutnya"
              className="flex min-h-11 min-w-11 items-center justify-center rounded-md border border-[#9fb09a] bg-white text-[#14231b] transition hover:border-[#024524] disabled:opacity-40"
            >
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>
          <p className="whitespace-nowrap text-center leading-6 text-[#526258] lg:justify-self-end lg:text-right">
            Ketik nomor halaman, lalu klik Pindah.
          </p>
        </div>
      )}
    </section>
  );
}
