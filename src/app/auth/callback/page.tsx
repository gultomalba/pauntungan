"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => {
      router.replace(data.session ? "/" : "/masuk");
      router.refresh();
    });
  }, [router]);

  return (
    <main className="mx-auto w-full max-w-md px-4 py-16 text-center">
      <p className="text-sm font-semibold text-[#526258]">Menyelesaikan masuk dengan Google...</p>
    </main>
  );
}
