"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function AuthForm({ mode }: { mode: "masuk" | "daftar" }) {
  const router = useRouter();
  const isRegister = mode === "daftar";
  const [fullName, setFullName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setInfo(null);
    const supabase = createClient();

    if (isRegister) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName, whatsapp } },
      });
      if (error) setError(error.message);
      else if (data.session) {
        router.push("/");
        router.refresh();
      } else setInfo("Pendaftaran berhasil. Cek email kamu untuk konfirmasi, lalu masuk.");
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError("Email atau kata sandi salah.");
      else {
        router.push("/");
        router.refresh();
      }
    }
    setLoading(false);
  }

  async function handleGoogle() {
    setGoogleLoading(true);
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) {
      setError("Masuk dengan Google belum bisa. Coba lagi atau pakai email.");
      setGoogleLoading(false);
    }
  }

  const input = "mt-1.5 min-h-12 w-full rounded-md border border-[#b9ad8f] bg-white px-3.5 py-3 text-base text-[#14231b] outline-none transition placeholder:text-[#7a857d] focus:border-[#024524]";

  return (
    <div className="mx-auto w-full max-w-md border border-[#d8d0bd] bg-[#fffdf6] p-6 shadow-[7px_7px_0_#d9e8c7] sm:p-8">
      <p className="-mx-6 -mt-6 mb-6 bg-[#024524] px-6 py-3 font-mono text-xs font-bold uppercase tracking-wide text-[#d9e8c7] sm:-mx-8 sm:-mt-8 sm:px-8">Akun pa(un)tungan</p>
      <h1 className="text-3xl font-extrabold tracking-tight text-[#14231b]">{isRegister ? "Buat akun" : "Masuk"}</h1>
      <p className="mt-2 text-sm leading-6 text-[#526258]">
        {isRegister ? "Buat akun untuk memesan kursi, membayar DP, dan membuka aksesmu." : "Masuk untuk melihat pesanan, pembayaran, dan aksesmu."}
      </p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                {isRegister && (
          <>
            <label className="block text-sm font-bold text-[#24352b]">
              Nomor WhatsApp
              <input
                type="tel"
                required
                inputMode="tel"
                autoComplete="tel"
                placeholder="08xxxxxxxxxx"
                pattern="[0-9+]{9,16}"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value.trim())}
                className={input}
              />
            </label>
            <label className="block text-sm font-bold text-[#24352b]">
              Nama lengkap
              <input
                required
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={input}
              />
            </label>
          </>
        )}
        <label className="block text-sm font-bold text-[#24352b]">
          Email
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
        </label>
        <label className="block text-sm font-bold text-[#24352b]">
          Kata sandi
          <span className="relative block">
            <input type={showPassword ? "text" : "password"} required minLength={8} autoComplete={isRegister ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} className={`${input} pr-12`} />
            <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"} className="absolute right-1 top-1/2 mt-0.5 flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center text-[#526258] hover:text-[#024524]">
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </span>
          {isRegister && <span className="mt-1 block text-xs font-semibold text-[#526258]">Minimal 8 karakter.</span>}
        </label>

        {error && <p className="border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-800" role="alert">{error}</p>}
        {info && <p className="border border-[#9fb09a] bg-[#eef5e4] px-3 py-2 text-sm font-semibold leading-6 text-[#024524]" role="status">{info}</p>}

        <button disabled={loading} className="min-h-12 w-full rounded-md bg-[#024524] px-5 py-3 font-extrabold text-white transition hover:bg-[#01351c] active:translate-y-px disabled:cursor-not-allowed disabled:bg-[#ddd6c3] disabled:text-[#43534a]">
          {loading ? "Memproses..." : isRegister ? "Daftar" : "Masuk"}
        </button>
      </form>

      <div className="mt-5 flex items-center gap-3 text-xs font-bold uppercase tracking-wide text-[#7a857d]">
        <span className="h-px flex-1 bg-[#d8d0bd]" />
        atau
        <span className="h-px flex-1 bg-[#d8d0bd]" />
      </div>
      <button type="button" onClick={handleGoogle} disabled={googleLoading} className="mt-4 flex min-h-12 w-full items-center justify-center gap-3 rounded-md border border-[#b9ad8f] bg-white px-5 py-3 font-extrabold text-[#14231b] transition hover:border-[#024524] active:translate-y-px disabled:cursor-not-allowed disabled:bg-[#ddd6c3] disabled:text-[#43534a]">
        <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>
        {googleLoading ? "Mengalihkan..." : "Masuk dengan Google"}
      </button>

      {isRegister && (
        <p className="mt-4 border-t border-dashed border-[#d8d0bd] pt-4 text-center text-xs leading-5 text-[#526258]">
          Dengan mendaftar, kamu menyetujui{" "}
          <Link href="/syarat-ketentuan" target="_blank" className="font-bold text-[#024524] underline decoration-[#83cd11] decoration-2 underline-offset-4">
            Syarat &amp; Ketentuan
          </Link>{" "}
          dan{" "}
          <Link href="/privasi" target="_blank" className="font-bold text-[#024524] underline decoration-[#83cd11] decoration-2 underline-offset-4">
            Kebijakan Privasi
          </Link>{" "}
          kami.
        </p>
      )}

      <p className="mt-4 flex flex-wrap items-center justify-center gap-1 text-center text-sm text-[#526258]">
        {isRegister ? "Sudah punya akun? " : "Belum punya akun? "}
        <Link href={isRegister ? "/masuk" : "/daftar"} className="inline-flex min-h-11 items-center px-1 font-extrabold text-[#024524] underline decoration-[#83cd11] decoration-2 underline-offset-4">
          {isRegister ? "Masuk" : "Daftar"}
        </Link>
      </p>
    </div>
  );
}