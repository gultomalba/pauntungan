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
    <div className="min-h-screen bg-slate-50">
      <Header />
      <main className="mx-auto max-w-2xl px-4 py-10">
        <Suspense fallback={<p className="text-slate-500">Memuat...</p>}>
          <Access params={params} />
        </Suspense>
      </main>
    </div>
  );
}
