import { Suspense } from "react";
import Header from "@/components/Header";
import ProductDetail from "@/components/ProductDetail";
import Footer from "@/components/Footer";

async function Detail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ProductDetail slug={slug} />;
}

export default function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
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
