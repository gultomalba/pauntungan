import Header from "@/components/Header";
import AuthForm from "@/components/AuthForm";

export const metadata = {
  title: "Daftar | pa(un)tungan",
  robots: { index: false, follow: false },
};

export default function DaftarPage() {
  return (
    <div className="min-h-screen bg-[#f7f3e8]">
      <Header />
      <main className="px-4 py-12">
        <AuthForm mode="daftar" />
      </main>
    </div>
  );
}