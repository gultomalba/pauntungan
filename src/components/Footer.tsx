import Link from "next/link";
import { company, waLink } from "@/lib/company";
import { CATEGORIES } from "@/lib/categories";

export default function Footer({ hideCta = false }: { hideCta?: boolean }) {
  return (
    <>
      {!hideCta && (
        <section className="border-t border-[#d8d0bd] bg-[#f7f3e8] py-12">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-[#14231b] sm:text-3xl">
                Sudah tahu layanan yang kamu mau?
              </h2>
              <p className="mt-2 max-w-2xl leading-7 text-[#43534a]">
                Pesan kursinya dari katalog. Kamu bisa mulai dengan DP 20%, lalu melunasi setelah akun siap.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/#katalog"
                className="inline-flex min-h-12 items-center rounded-md bg-[#024524] px-6 py-3 font-bold text-white transition hover:bg-[#063d25] active:translate-y-px"
              >
                Buka katalog layanan
              </Link>
              <a
                href={waLink("Halo pa(un)tungan, saya mau tanya soal patungan.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center rounded-md border border-[#024524] px-6 py-3 font-bold text-[#024524] transition hover:bg-[#eef5e4] active:translate-y-px"
              >
                Tanya admin
              </a>
            </div>
          </div>
        </section>
      )}

      <footer className="bg-[#10231a] py-12 text-sm text-[#d9e8c7]">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 md:grid-cols-[1.3fr_0.7fr_1.4fr]">
          <div>
            <p className="text-2xl font-extrabold tracking-tight text-white">
              pa<span className="text-[#83cd11]">(un)</span>tungan
            </p>
            <p className="mt-3 max-w-sm leading-7">
              Langganan digital yang biayanya dibagi per kursi. Pesan dulu, bayar bagianmu saja.
            </p>
            <nav aria-label="Kategori alat kerja" className="mt-4">
              <p className="font-bold text-white">Kategori alat kerja</p>
              <div className="mt-2 flex flex-col items-start">
                {CATEGORIES.map((category) => (
                  <Link
                    key={category.slug}
                    href={`/kategori/${category.slug}`}
                    className="inline-flex min-h-11 items-center transition hover:text-white"
                  >
                    {category.name}
                  </Link>
                ))}
              </div>
            </nav>
          </div>

          <nav aria-label="Tautan hukum">
            <p className="font-bold text-white">Ketentuan</p>
            <div className="mt-3 flex flex-col items-start">
              <Link href="/syarat-ketentuan" className="inline-flex min-h-11 items-center transition hover:text-white">
                Syarat dan Ketentuan
              </Link>
              <Link href="/privasi" className="inline-flex min-h-11 items-center transition hover:text-white">
                Kebijakan Privasi
              </Link>
            </div>
          </nav>

          <address className="not-italic">
            <p className="font-bold text-white">{company.legalName}</p>
            {company.nib && <p className="mt-2">NIB {company.nib}</p>}
            <p className="mt-2 leading-7">{company.address}</p>
            <p className="mt-2">
              <a href={`mailto:${company.email}`} className="inline-flex min-h-11 items-center break-all transition hover:text-white">
                {company.email}
              </a>
            </p>
            <p>
              <a
                href={waLink("Halo pa(un)tungan")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center transition hover:text-white"
              >
                WhatsApp {company.whatsappDisplay}
              </a>
            </p>
          </address>
        </div>
        <div className="mx-auto mt-10 max-w-6xl border-t border-dashed border-[#466252] px-4 pt-6 text-xs text-[#b9cdb2]">
          © 2026 {company.legalName}. Semua hak dilindungi.
        </div>
      </footer>
    </>
  );
}
