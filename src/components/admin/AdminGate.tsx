"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AdminGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [state, setState] = useState<"loading" | "admin" | "denied">("loading");

  useEffect(() => {
    const supabase = createClient();
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/masuk");
        return;
      }
      const { data } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
      setState(data?.role === "admin" ? "admin" : "denied");
    })();
  }, [router]);

  if (state === "loading") return <p className="border border-[#d8d0bd] bg-[#fffdf6] p-5 text-[#43534a]" role="status">Memeriksa akses admin...</p>;
  if (state === "denied") {
    return (
      <div className="border border-[#d8d0bd] bg-[#fffdf6] p-8 text-center shadow-[6px_6px_0_#e7dfca]">
        <p className="text-lg font-extrabold text-[#14231b]">Halaman ini khusus admin.</p>
        <p className="mt-2 text-sm leading-6 text-[#526258]">Akun yang sedang masuk tidak punya akses admin.</p>
      </div>
    );
  }
  return <>{children}</>;
}