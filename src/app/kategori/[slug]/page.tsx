import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, ChevronDown } from "lucide-react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import ProductLogo from "@/components/ProductLogo";
import { CATEGORIES, getCategory } from "@/lib/categories";
import { formatRupiah } from "@/lib/products";
import { getCategoryProducts } from "@/lib/productsServer";
import { categoryGraphSchema } from "@/lib/schema";
import { absoluteUrl } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

// Daftar kategori besar dibatasi supaya halaman tetap ringan.
// Layanan pahlawan dan produk Populer tampil lebih dulu.
const DISPLAY_LIMIT = 60;

export function generateStaticParams() {
  return CATEGORIES.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) return { title: "Kategori | pa(un)tungan" };
  const canonical = absoluteUrl(`/kategori/${category.slug}`);
  return {
    title: category.title,
    description: category.metaDescription,
    alternates: { canonical },
    openGraph: {
      title: category.title,
      description: category.metaDescription,
      url: canonical,
      siteName: "pa(un)tungan",
      locale: "id_ID",
      type: "website",
    },
    twitter: {
      card: "summary",
      title: category.title,
      description: category.metaDescription,
    },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();

  const result = await getCategoryProducts(category.slug);
  const products = result?.items.slice(0, DISPLAY_LIMIT) ?? [];
  const total = result?.total ?? 0;

  return (
    <div className="min-h-screen bg-[#f7f3e8] text-[#14231b]">
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
        <JsonLd data={categoryGraphSchema(category, products)} />

        <nav aria-label="Jejak halaman" className="text-sm font-semibold">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center text-[#43534a] underline decoration-[#83cd11] decoration-2 underline-offset-4 hover:text-[#024524]"
          >
            Beranda
          </Link>
          <span className="mx-2 text-[#526258]" aria-hidden>
            /
          </span>
          <span className="text-[#024524]">{category.name}</span>
        </nav>

        <section className="mt-4 border border-[#d8d0bd] bg-[#fffdf6] p-5 shadow-[6px_6px_0_#e7dfca] sm:p-8">
          <p className="text-sm font-bold text-[#024524]">
            Kategori patungan
          </p>
          <h1 className="mt-2 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            {category.heading}
          </h1>
          {category.intro.map((paragraph) => (
            <p
              key={paragraph.slice(0, 32)}
              className="mt-4 max-w-3xl leading-7 text-[#43534a]"
            >
              {paragraph}
            </p>
          ))}

          <div className="mt-6 grid gap-6 border-t border-dashed border-[#cbd5c0] pt-6 md:grid-cols-2">
            <div>
              <h2 className="font-extrabold text-[#024524]">
                Cocok untuk siapa
              </h2>
              <ul className="mt-3 space-y-2">
                {category.audience.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-sm leading-6 text-[#43534a]"
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#024524]"
                      aria-hidden
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="border border-dashed border-[#9fb09a] bg-[#eef5e4] p-4">
              <h2 className="font-extrabold text-[#024524]">
                Cara patungannya
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#43534a]">
                Pilih layanan, pesan satu kursi, lalu bayar DP 20% dulu atau
                langsung lunas lewat QRIS. Sisa DP dibayar setelah akun siap.
                Kalau kami gagal menyediakan akun, pembayaranmu dikembalikan
                penuh. Akses dikirim di situs setelah pembayaran terverifikasi.
              </p>
            </div>
          </div>
        </section>

        <section className="mt-12" aria-label={`Daftar layanan ${category.name}`}>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight">
                Layanan {category.name}
              </h2>
              <p className="mt-1 text-sm text-[#526258]">
                {total > 0
                  ? total > products.length
                    ? `Menampilkan ${products.length} dari ${total} layanan. Harga adalah harga satu kursi untuk satu orang.`
                    : `${total} layanan tersedia. Harga adalah harga satu kursi untuk satu orang.`
                  : "Daftar layanan sedang dimuat dari katalog."}
              </p>
            </div>
            <Link
              href="/#katalog"
              className="inline-flex min-h-11 items-center font-bold text-[#024524] underline decoration-[#83cd11] decoration-2 underline-offset-4"
            >
              Lihat semua katalog
            </Link>
          </div>

          {products.length > 0 ? (
            <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {products.map((product) => (
                <Link
                  key={product.id}
                  href={`/patungan/${product.slug}`}
                  className="group border border-[#d8d0bd] bg-[#fffdf6] p-3 transition hover:-translate-y-0.5 hover:border-[#024524] hover:shadow-[5px_5px_0_#d9e8c7] active:translate-y-0"
                >
                  <div className="relative">
                    <ProductLogo
                      name={product.name}
                      logoUrl={product.logo_url}
                    />
                    {product.is_popular && (
                      <span className="absolute left-2 top-2 z-10 bg-[#83cd11] px-2 py-1 text-[11px] font-extrabold text-[#14231b]">
                        Populer
                      </span>
                    )}
                  </div>
                  <p className="mt-4 line-clamp-2 min-h-10 text-sm font-bold leading-5 group-hover:text-[#024524]">
                    {product.name}
                  </p>
                  <p className="mt-2 border-t border-dashed border-[#cbd5c0] pt-3 text-sm font-extrabold tabular-nums text-[#024524]">
                    {formatRupiah(product.price_per_seat)}
                    <span className="mt-0.5 block text-xs font-semibold text-[#526258]">
                      per orang /{" "}
                      {product.period === "tahun" ? "tahun" : "bulan"}
                    </span>
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <p className="mt-5 border border-[#d8d0bd] bg-[#fffdf6] p-5 text-sm leading-6 text-[#43534a]">
              Daftar layanan kategori ini belum bisa dimuat saat ini. Buka{" "}
              <Link
                href="/#katalog"
                className="font-bold text-[#024524] underline decoration-[#83cd11] decoration-2 underline-offset-4"
              >
                katalog utama
              </Link>{" "}
              untuk mencari layanannya.
            </p>
          )}
        </section>

        <section className="mt-12">
          <h2 className="text-2xl font-extrabold tracking-tight">
            Pertanyaan yang Sering Diajukan
          </h2>
          <div className="mt-5 divide-y divide-[#e0d8c4] border border-[#d8d0bd] bg-[#fffdf6]">
            {category.faqs.map((faq) => (
              <details key={faq.q} className="group">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-bold leading-6 [&::-webkit-details-marker]:hidden">
                  {faq.q}
                  <ChevronDown
                    className="h-5 w-5 shrink-0 text-[#024524] transition group-open:rotate-180"
                    aria-hidden
                  />
                </summary>
                <p className="px-5 pb-5 text-sm leading-7 text-[#43534a]">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        <nav
          aria-label="Kategori alat kerja lain"
          className="mt-12 border-t border-dashed border-[#cbd5c0] pt-6"
        >
          <h2 className="font-extrabold">Kategori alat kerja lain</h2>
          <div className="mt-3 flex flex-wrap gap-3">
            {CATEGORIES.filter((item) => item.slug !== category.slug).map(
              (item) => (
                <Link
                  key={item.slug}
                  href={`/kategori/${item.slug}`}
                  className="inline-flex min-h-11 items-center border border-[#024524] bg-[#fffdf6] px-4 py-2 font-bold text-[#024524] transition hover:bg-[#eef5e4]"
                >
                  {item.name}
                </Link>
              ),
            )}
          </div>
        </nav>
      </main>
      <Footer />
    </div>
  );
}
