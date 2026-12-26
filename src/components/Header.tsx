"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, User, Package, LogOut, ShieldCheck, Moon, Sun } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const itemClass =
  "flex min-h-11 min-w-10 flex-col sm:min-w-11 items-center justify-center gap-0.5 px-2 text-[#43534a] transition hover:text-[#024524] active:text-[#024524]";

export default function Header() {
  const router = useRouter();
  const [loggedIn, setLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [identity, setIdentity] = useState<string | null>(null);
  const [searchText, setSearchText] = useState("");
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("tema", next ? "gelap" : "terang");
    } catch {}
  }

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

    // onAuthStateChange langsung mengirim sesi awal (INITIAL_SESSION),
    // jadi tidak perlu getUser() terpisah yang memicu query profil dobel.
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
      className="flex overflow-hidden rounded-md border border-[#b9c4b2] bg-white focus-within:border-[#024524]"
    >
      <input
        type="search"
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
        placeholder="Cari layanan patungan..."
        aria-label="Cari layanan patungan"
        className="min-h-11 w-full px-3 py-2 text-sm text-[#14231b] outline-none placeholder:text-[#68766d]"
      />
      <button type="submit" aria-label="Cari" className="min-h-11 min-w-11 bg-[#024524] px-4 text-white transition hover:bg-[#063d25] active:bg-[#063d25]">
        <Search size={18} aria-hidden="true" />
      </button>
    </form>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-[#d8d0bd] bg-[#fffdf6]">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-1 px-3 sm:gap-4 sm:px-4">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <Image src="/icon.png" alt="" width={40} height={40} priority className="h-10 w-10" />
          <span className="text-base font-extrabold tracking-tight text-[#024524] sm:text-xl">
          pa<span className="text-[#83cd11]">(un)</span>tungan
          </span>
        </Link>

        <div className="hidden flex-1 md:block">{searchForm}</div>

        <nav className="ml-auto flex items-center md:ml-0">
          <button onClick={toggleTheme} aria-label={dark ? "Mode terang" : "Mode gelap"} className={itemClass}>
            {dark ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
            <span className="text-[11px]">{dark ? "Terang" : "Gelap"}</span>
          </button>
          {isAdmin && (
            <Link href="/admin" className={itemClass}>
              <ShieldCheck size={20} aria-hidden="true" />
              <span className="text-[11px]">Admin</span>
            </Link>
          )}
          {loggedIn && (
            <Link href="/akun" className={itemClass}>
              <User size={20} aria-hidden="true" />
              <span className="text-[11px]">Akun</span>
            </Link>
          )}
          <Link href="/pesanan" className={itemClass}>
            <Package size={20} aria-hidden="true" />
            <span className="text-[11px]">Pesanan</span>
          </Link>
          {loggedIn && identity && (
            <span className="hidden max-w-[140px] items-center gap-2 px-2 sm:flex" title={identity}>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#024524] text-sm font-bold text-white">{identity.trim().charAt(0).toUpperCase()}</span>
              <span className="truncate text-xs font-semibold text-[#43534a]">{identity}</span>
            </span>
          )}
          {loggedIn ? (
            <button onClick={logout} className={itemClass}>
              <LogOut size={20} aria-hidden="true" />
              <span className="text-[11px]">Keluar</span>
            </button>
          ) : (
            <Link href="/masuk" className={itemClass}>
              <User size={20} aria-hidden="true" />
              <span className="text-[11px]">Masuk</span>
            </Link>
          )}
        </nav>
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-3 md:hidden">{searchForm}</div>
    </header>
  );
}
