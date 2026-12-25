import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { company, waLink } from "@/lib/company";

export type LegalSection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
};

export default function LegalArticle({
  title,
  intro,
  sections,
}: {
  title: string;
  intro: string;
  sections: LegalSection[];
}) {
  return (
    <div className="min-h-screen bg-[#f7f3e8]">
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
        <p className="font-mono text-xs font-bold uppercase tracking-wide text-[#526258]">Dokumen pa(un)tungan</p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-[#14231b]">{title}</h1>
        <p className="mt-4 inline-flex min-h-8 items-center bg-[#d9e8c7] px-3 py-1 font-mono text-xs font-bold text-[#024524]">Berlaku sejak 19 Desember 2026</p>
        <p className="mt-5 max-w-2xl text-base leading-7 text-[#43534a]">{intro}</p>

        <div className="mt-10 border-t-2 border-[#024524]">
          {sections.map((s, i) => (
            <section key={s.heading} className="grid gap-3 border-b border-dashed border-[#c9c0aa] py-7 sm:grid-cols-[3rem_1fr]">
              <span className="flex h-10 w-10 items-center justify-center bg-[#83cd11] font-mono text-sm font-bold text-[#14231b]">{i + 1}</span>
              <div>
              <h2 className="text-xl font-extrabold tracking-tight text-[#14231b]">{s.heading}</h2>
              {s.paragraphs?.map((p) => (
                <p key={p} className="mt-3 text-[15px] leading-7 text-[#43534a]">
                  {p}
                </p>
              ))}
              {s.bullets && (
                <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-7 text-[#43534a] marker:text-[#024524]">
                  {s.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-10 bg-[#024524] p-6 text-sm leading-7 text-[#d9e8c7] shadow-[7px_7px_0_#d9e8c7]">
          <p className="text-lg font-extrabold text-white">Hubungi kami</p>
          <p className="mt-1">
            {company.legalName}, {company.address}. Email: {company.email}. WhatsApp:{" "}
            <a
              href={waLink("Halo pa(un)tungan, saya mau bertanya soal ketentuan layanan.")}
              target="_blank"
              rel="noopener noreferrer"
              className="font-extrabold text-white underline decoration-[#83cd11] decoration-2 underline-offset-4"
            >
              {company.whatsappDisplay}
            </a>
            .
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
