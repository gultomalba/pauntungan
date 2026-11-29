import { MessageCircle } from "lucide-react";
import { waLink } from "@/lib/company";

export default function JoinWhatsApp() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-10">
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white">
          <MessageCircle size={30} />
        </span>
        <h3 className="text-xl font-bold text-slate-900">Minat untuk join Grup Patungan?</h3>
        <p className="max-w-md text-sm text-slate-600">
          Tanyakan grup yang sedang berjalan, produk yang tersedia, dan cara bergabung langsung lewat WhatsApp.
        </p>
        <a
          href={waLink("Halo pa(un)tungan, saya berminat bergabung di Grup Patungan.")}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-lg bg-[#25D366] px-6 py-3 font-semibold text-white hover:opacity-90"
        >
          Chat via WhatsApp
        </a>
      </div>
    </section>
  );
}