import { Suspense } from "react";
import Header from "@/components/Header";
import ProductCatalog from "@/components/ProductCatalog";
import HowItWorks from "@/components/HowItWorks";
import GroupTable from "@/components/GroupTable";
import JoinWhatsApp from "@/components/JoinWhatsApp";
import GroupExplain from "@/components/GroupExplain";
import Guarantee from "@/components/Guarantee";
import Footer from "@/components/Footer";
import { getCatalogPage } from "@/lib/productsServer";

async function CatalogWithQuery({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q : "";
  const catalog = await getCatalogPage(query);
  return (
    <ProductCatalog
      initialQuery={query}
      initialItems={catalog?.items}
      initialTotal={catalog?.total}
    />
  );
}

const receiptRows = [
  ["Harga produk di katalog", "per orang"],
  ["Bayar di awal", "DP 20%"],
  ["Sisa pembayaran", "80% saat akun siap"],
  ["Pembayaran", "QRIS"],
];

export default function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  return (
    <div className="min-h-screen bg-[#f7f3e8] text-[#14231b]">
      <Header />
      <main>
        <section className="border-b border-[#d8d0bd]">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:py-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:py-12">
            <div>
              <p className="text-sm font-bold text-[#024524]">
                Patungan berbagai produk digital
              </p>
              <h1 className="mt-2 max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
                Langganan Bersama,{" "}
                <span className="font-extrabold tracking-tight text-[#024524]">
                  <span className="text-[#83cd11]">(un)</span>tung
                </span>{" "}
                sama-sama.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-[#43534a] sm:text-lg">
                Pilih produk, pesan akun, bayar DP 20% atau bayar lunas. Nikmati akun kamu.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <a
                  href="#katalog"
                  className="inline-flex min-h-12 items-center rounded-md bg-[#024524] px-6 py-3 font-bold text-white transition hover:bg-[#063d25] active:translate-y-px"
                >
                  Cari layanan patungan
                </a>
                <a
                  href="#cara-kerja"
                  className="inline-flex min-h-12 items-center border-b-2 border-[#83cd11] px-1 py-3 font-bold text-[#024524] transition hover:border-[#024524]"
                >
                  Baca cara kerjanya
                </a>
              </div>
              <p className="mt-4 max-w-xl text-sm leading-6 text-[#43534a]">
                Note: akun gagal tersedia, refund penuh untuk kamu!
              </p>
            </div>

            <aside
              aria-label="Cara kerja pa(un)tungan"
              className="relative mx-auto w-full max-w-md rotate-1 bg-white px-6 py-6 shadow-[8px_8px_0_#d9e8c7] sm:px-8"
            >
              <div className="flex items-start justify-between gap-4 border-b-2 border-dashed border-[#cbd5c0] pb-4">
                <div>
                  <p className="text-xl font-extrabold text-[#024524]">
                    Cara Kerja{" "}
                    <span className="tracking-tight">
                      Pa<span className="text-[#83cd11]">(un)</span>tungan
                    </span>
                  </p>
                </div>
                <span className="bg-[#83cd11] px-2 py-1 font-mono text-xs font-bold text-[#14231b]">
                  DP 20%
                </span>
              </div>

              <dl className="divide-y divide-dashed divide-[#d8d0bd] font-mono text-sm">
                {receiptRows.map(([label, value]) => (
                  <div key={label} className="flex items-baseline justify-between gap-5 py-3">
                    <dt className="text-[#526258]">{label}</dt>
                    <dd className="text-right font-semibold text-[#14231b]">{value}</dd>
                  </div>
                ))}
              </dl>

              <p className="border-t-2 border-dashed border-[#cbd5c0] pt-4 text-sm leading-6 text-[#43534a]">
                Kenapa cukup DP 20% dulu? Karena banyak penjual akun yang scam, pelanggan sudah bayar malah tidak diurus. Berangkat dari pengalaman kami sendiri, sisa pembayaran baru kamu bayar setelah akun siap.
              </p>
            </aside>
          </div>
        </section>

        <Suspense
          fallback={
            <section id="katalog" className="mx-auto max-w-6xl px-4 py-14">
              <p className="text-[#43534a]" role="status">
                Memuat daftar layanan...
              </p>
            </section>
          }
        >
          <CatalogWithQuery searchParams={searchParams} />
        </Suspense>
        <HowItWorks />
        <GroupTable />
        <JoinWhatsApp />
        <GroupExplain />
        <Guarantee />
      </main>
      <Footer />
    </div>
  );
}
