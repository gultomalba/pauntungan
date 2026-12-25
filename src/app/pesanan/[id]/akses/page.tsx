import { Suspense } from "react";
import Header from "@/components/Header";
import AccessView from "@/components/AccessView";

// Pola yang sama dengan pesanan/[id]/bayar: parameter dinamis dibaca di
// dalam Suspense agar aman dengan Cache Components.
async function Access({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AccessView orderId={id} />;
}

export default function AksesPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="min-h-screen bg-[#f7f3e8]">
      <Header />
      <main className="mx-auto max-w-2xl px-4 py-10">
        <Suspense fallback={<p className="border border-[#d8d0bd] bg-[#fffdf6] p-5 text-[#43534a]" role="status">Memuat akses...</p>}>
          <Access params={params} />
        </Suspense>
      </main>
    </div>
  );
}
