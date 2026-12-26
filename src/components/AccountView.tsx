"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function AccountView() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [role, setRole] = useState("user");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) {
        router.replace("/masuk");
        return;
      }
      setEmail(data.user.email ?? "");
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, whatsapp, role")
        .eq("id", data.user.id)
        .maybeSingle();
      setFullName(profile?.full_name ?? "");
      setWhatsapp(profile?.whatsapp ?? "");
      setRole(profile?.role ?? "user");
      setLoading(false);
    });
  }, [router]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setError(null);
    setInfo(null);
    const supabase = createClient();
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: fullName.trim(), whatsapp: whatsapp.trim() || null })
      .eq("id", data.user.id);
    if (error) setError("Profil belum tersimpan. Coba lagi.");
    else setInfo("Profil tersimpan.");
    setSavingProfile(false);
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    setSavingPassword(true);
    setError(null);
    setInfo(null);
    const { error } = await createClient().auth.updateUser({ password });
    if (error) setError("Kata sandi belum tersimpan. Coba lagi.");
    else {
      setInfo("Kata sandi tersimpan. Sekarang kamu bisa masuk pakai email dan kata sandi juga.");
      setPassword("");
    }
    setSavingPassword(false);
  }

  const input = "mt-1.5 min-h-12 w-full rounded-md border border-[#b9ad8f] bg-white px-3.5 py-3 text-base text-[#14231b] outline-none transition placeholder:text-[#7a857d] focus:border-[#024524]";
  const card = "border border-[#d8d0bd] bg-[#fffdf6] p-6 shadow-[7px_7px_0_#d9e8c7] sm:p-8";

  if (loading) return <p className="text-sm font-semibold text-[#526258]">Memuat akun...</p>;

  return (
    <div className="space-y-6">
      <div className={card}>
        <p className="-mx-6 -mt-6 mb-6 bg-[#024524] px-6 py-3 font-mono text-xs font-bold uppercase tracking-wide text-[#d9e8c7] sm:-mx-8 sm:-mt-8 sm:px-8">Akun pa(un)tungan</p>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#14231b]">Akun saya</h1>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between gap-4 border-b border-dashed border-[#d8d0bd] pb-2">
            <dt className="font-bold text-[#43534a]">Email</dt>
            <dd className="text-right font-semibold text-[#14231b]">{email}</dd>
          </div>
          <div className="flex justify-between gap-4 border-b border-dashed border-[#d8d0bd] pb-2">
            <dt className="font-bold text-[#43534a]">Peran</dt>
            <dd className="text-right font-semibold text-[#14231b]">{role === "admin" ? "Admin" : "Pelanggan"}</dd>
          </div>
        </dl>

        <form onSubmit={saveProfile} className="mt-5 space-y-4">
          <label className="block text-sm font-bold text-[#24352b]">
            Nama lengkap
            <input required autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} className={input} />
          </label>
          <label className="block text-sm font-bold text-[#24352b]">
            Nomor WhatsApp
            <input type="tel" inputMode="tel" autoComplete="tel" placeholder="08xxxxxxxxxx" pattern="[0-9+]{9,16}" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value.trim())} className={input} />
            <span className="mt-1 block text-xs font-semibold text-[#526258]">Dipakai admin untuk menghubungimu soal pesanan dan akses.</span>
          </label>
          <button disabled={savingProfile} className="min-h-12 w-full rounded-md bg-[#024524] px-5 py-3 font-extrabold text-white transition hover:bg-[#01351c] active:translate-y-px disabled:cursor-not-allowed disabled:bg-[#ddd6c3] disabled:text-[#43534a]">
            {savingProfile ? "Menyimpan..." : "Simpan profil"}
          </button>
        </form>
      </div>

      <div className={card}>
        <h2 className="text-xl font-extrabold tracking-tight text-[#14231b]">Kata sandi</h2>
        <p className="mt-2 text-sm leading-6 text-[#526258]">Tambah atau ubah kata sandi supaya kamu juga bisa masuk pakai email, tidak hanya Google.</p>
        <form onSubmit={savePassword} className="mt-4 space-y-4">
          <label className="block text-sm font-bold text-[#24352b]">
            Kata sandi baru
            <span className="relative block">
              <input type={showPassword ? "text" : "password"} required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={`${input} pr-12`} />
              <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"} className="absolute right-1 top-1/2 mt-0.5 flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center text-[#526258] hover:text-[#024524]">
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </span>
            <span className="mt-1 block text-xs font-semibold text-[#526258]">Minimal 8 karakter.</span>
          </label>
          <button disabled={savingPassword} className="min-h-12 w-full rounded-md bg-[#024524] px-5 py-3 font-extrabold text-white transition hover:bg-[#01351c] active:translate-y-px disabled:cursor-not-allowed disabled:bg-[#ddd6c3] disabled:text-[#43534a]">
            {savingPassword ? "Menyimpan..." : "Simpan kata sandi"}
          </button>
        </form>
      </div>

      <button onClick={async () => { await createClient().auth.signOut(); router.push("/"); router.refresh(); }} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-md border border-red-300 bg-white px-5 py-3 font-extrabold text-red-800 transition hover:bg-red-50 active:translate-y-px">
        <LogOut size={18} aria-hidden="true" /> Keluar
      </button>

      {error && <p className="border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-800" role="alert">{error}</p>}
      {info && <p className="border border-[#9fb09a] bg-[#eef5e4] px-3 py-2 text-sm font-semibold leading-6 text-[#024524]" role="status">{info}</p>}
    </div>
  );
}
