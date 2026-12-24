"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Bell, User, Package, LogOut, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const itemClass =
  "flex flex-col items-center gap-0.5 px-2 text-slate-600 hover:text-emerald-700";

export default function Header() {
  const router = useRouter();
  const [loggedIn, setLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [identity, setIdentity] = useState<string | null>(null);
  const [searchText, setSearchText] = useState("");

  useEffect(() => {
    const supabase = createClient();

    async function checkUser(user: { id: string; email?: string } | undefined) {
      setLoggedIn(!!user);
      if (!user) {
        setIsAdmin(false);
        setIdentity(null);
        return;
      }
      const { data } = await supabase
        .from("profiles")
        .select("role, full_name")
        .eq("id", user.id)
        .maybeSingle();
      setIsAdmin(data?.role === "admin");
      setIdentity(data?.full_name || user.email || null);
    }

    supabase.auth.getUser().then(({ data }) => checkUser(data.user ?? undefined));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      checkUser(session?.user);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = searchText.trim();
    router.push(q ? `/?q=${encodeURIComponent(q)}#katalog` : "/#katalog");
    if (window.location.pathname === "/") {
      // sudah di beranda: pastikan tampilan bergeser ke katalog
      setTimeout(() => {
        document.getElementById("katalog")?.scrollIntoView({ behavior: "smooth" });
      }, 50);
    }
  }

  async function logout() {
    await createClient().auth.signOut();
    router.push("/");
    router.refresh();
  }

  const searchForm = (
    <form
      onSubmit={submitSearch}
      role="search"
      className="flex overflow-hidden rounded-lg border border-slate-300 bg-white focus-within:border-emerald-600"
    >
      <input
        type="search"
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
        placeholder="Cari layanan patungan..."
        aria-label="Cari layanan patungan"
        className="w-full px-3 py-2 text-sm outline-none"
      />
      <button type="submit" aria-label="Cari" className="bg-emerald-600 px-4 text-white hover:bg-emerald-700">
        <Search size={18} />
      </button>
    </form>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <Image src="/icon.png" alt="" width={40} height={40} priority className="h-10 w-10" />
          <span className="text-xl font-extrabold tracking-tight text-[#024524]">
          pa<span className="text-[#83cd11]">(un)</span>tungan
          </span>
        </Link>

        <div className="hidden flex-1 md:block">{searchForm}</div>

        <nav className="ml-auto flex items-center md:ml-0">
          {isAdmin && (
            <Link href="/admin" className={itemClass}>
              <ShieldCheck size={20} />
              <span className="hidden text-[11px] sm:block">Admin</span>
            </Link>
          )}
          <Link href="#" className={itemClass}>
            <Bell size={20} />
            <span className="hidden text-[11px] sm:block">Notifikasi</span>
          </Link>
          <Link href="/pesanan" className={itemClass}>
            <Package size={20} />
            <span className="hidden text-[11px] sm:block">Pesanan</span>
          </Link>
          {loggedIn && identity && (
            <span className="hidden max-w-[140px] items-center gap-2 px-2 sm:flex" title={identity}>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">{identity.trim().charAt(0).toUpperCase()}</span>
              <span className="truncate text-xs font-semibold text-slate-700">{identity}</span>
            </span>
          )}
          {loggedIn ? (
            <button onClick={logout} className={itemClass}>
              <LogOut size={20} />
              <span className="hidden text-[11px] sm:block">Keluar</span>
            </button>
          ) : (
            <Link href="/masuk" className={itemClass}>
              <User size={20} />
              <span className="hidden text-[11px] sm:block">Masuk</span>
            </Link>
          )}
        </nav>
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-3 md:hidden">{searchForm}</div>
    </header>
  );
}
