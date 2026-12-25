import { Suspense } from "react";
import Header from "@/components/Header";
import PaymentView from "@/components/PaymentView";
import Footer from "@/components/Footer";

async function Pay({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PaymentView orderId={id} />;
}

export default function BayarPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="min-h-screen bg-[#f7f3e8]">
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <Suspense fallback={<p className="text-[#43534a]" role="status">Memuat pembayaran...</p>}>
          <Pay params={params} />
        </Suspense>
      </main>
      <Footer hideCta />
    </div>
  );
}