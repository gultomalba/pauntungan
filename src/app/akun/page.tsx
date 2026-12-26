import Header from "@/components/Header";
import AccountView from "@/components/AccountView";

export const metadata = {
  title: "Akun Saya | pa(un)tungan",
  robots: { index: false, follow: false },
};

export default function AkunPage() {
  return (
    <div className="min-h-screen bg-[#f7f3e8]">
      <Header />
      <main className="mx-auto max-w-md px-4 py-10">
        <AccountView />
      </main>
    </div>
  );
}
