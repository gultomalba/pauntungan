import { Suspense } from "react";
import type { Metadata } from "next";
import Header from "@/components/Header";
import ProductDetail from "@/components/ProductDetail";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import { formatRupiah } from "@/lib/products";
import { categoryForProduct } from "@/lib/categories";
import { getProductBenefits } from "@/lib/productBenefits";
import { getProductDescription } from "@/lib/productDescriptions";
import { getProductFaqs } from "@/lib/productFaqs";
import { productGraphSchema } from "@/lib/schema";
import {
  getOpenGroup,
  getProductBySlug,
  getRelatedProducts,
} from "@/lib/productsServer";
import { absoluteUrl } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  const canonical = absoluteUrl(`/patungan/${slug}`);

  if (!product) {
    return {
      title: "Layanan patungan | pa(un)tungan",
      description:
        "Patungan langganan digital per orang. Bayar DP 20% dulu, sisa setelah akun siap, refund penuh bila akun gagal disediakan.",
      alternates: { canonical },
      robots: product === null ? { index: false, follow: true } : undefined,
    };
  }

  const period = product.period === "tahun" ? "tahun" : "bulan";
  const price = formatRupiah(product.price_per_seat).replace("Rp ", "Rp");
  const title = `Patungan ${product.name} ${price}/orang/${period} | pa(un)tungan`;
  const description = `Kursi patungan ${product.name} ${price} per orang per ${period}. Bayar DP 20% dulu, sisa setelah akun siap. Refund penuh bila akun gagal disediakan.`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: "pa(un)tungan",
      locale: "id_ID",
      type: "website",
      images: product.logo_url ? [{ url: product.logo_url }] : undefined,
    },
    twitter: {
      card: "summary",
      title,
      description,
      images: product.logo_url ? [product.logo_url] : undefined,
    },
  };
}

async function Detail({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (product === undefined) {
    // Data server tidak tersedia, komponen client mengambil sendiri.
    return <ProductDetail key={slug} slug={slug} />;
  }
  if (product === null) {
    return <ProductDetail key={slug} slug={slug} initialProduct={null} />;
  }

  const [group, related] = await Promise.all([
    getOpenGroup(product.id),
    getRelatedProducts(product),
  ]);
  const description =
    product.description ?? getProductDescription(slug, product.name);
  const category = categoryForProduct(slug);

  return (
    <>
      <JsonLd
        data={productGraphSchema(
          product,
          description,
          category,
          group === undefined ? undefined : group !== null,
          getProductFaqs(product.name, product.delivery_type),
        )}
      />
      <ProductDetail
        key={slug}
        slug={slug}
        initialProduct={{
          id: product.id,
          name: product.name,
          description,
          price_per_seat: product.price_per_seat,
          period: product.period,
          logo_url: product.logo_url,
          delivery_type: product.delivery_type,
        }}
        initialGroup={group}
        initialRelated={related}
        initialBenefits={getProductBenefits(slug, product.name)}
        category={
          category ? { slug: category.slug, name: category.name } : null
        }
      />
    </>
  );
}

export default function ProductPage({ params }: Props) {
  return (
    <div className="min-h-screen bg-[#f7f3e8]">
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <Suspense fallback={<p className="text-[#43534a]" role="status">Memuat layanan...</p>}>
          <Detail params={params} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
