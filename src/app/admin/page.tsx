import Header from "@/components/Header";
import AdminGate from "@/components/admin/AdminGate";
import AdminOrders from "@/components/admin/AdminOrders";

export const metadata = {
  title: "Admin | pa(un)tungan",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <div className="min-h-screen bg-[#f7f3e8]">
      <Header />
      <main className="mx-auto max-w-5xl px-4 py-10">
        <p className="font-mono text-xs font-bold uppercase tracking-wide text-[#526258]">Ruang kerja admin</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#14231b]">Verifikasi pembayaran</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#526258]">Cocokkan nominal persis termasuk kode unik, periksa bukti, lalu konfirmasi atau tolak dengan alasan yang jelas.</p>
        <div className="mt-6">
          <AdminGate>
            <AdminOrders />
          </AdminGate>
        </div>
      </main>
    </div>
  );
}