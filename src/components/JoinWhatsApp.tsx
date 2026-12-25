import { waLink } from "@/lib/company";

export default function JoinWhatsApp() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <div className="grid gap-6 bg-[#024524] px-6 py-8 text-white sm:px-8 lg:grid-cols-[1fr_auto] lg:items-center">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">
            Layanan yang kamu cari belum ada di grup berjalan?
          </h2>
          <p className="mt-2 max-w-2xl leading-7 text-[#d9e8c7]">
            Tanyakan ke admin. Sebutkan nama layanannya, nanti kami cek apakah kursinya bisa dibuka atau sudah ada grup yang cocok.
          </p>
        </div>
        <a
          href={waLink("Halo pa(un)tungan, saya mau menanyakan grup patungan yang sedang berjalan.")}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-12 items-center justify-center rounded-md bg-[#83cd11] px-6 py-3 font-extrabold text-[#14231b] transition hover:bg-[#9be02d] active:translate-y-px"
        >
          Tanya grup lewat WhatsApp
        </a>
      </div>
    </section>
  );
}
