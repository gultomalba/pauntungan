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
    <div className="min-h-screen bg-slate-50">
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">{title}</h1>
        <p className="mt-2 text-sm text-slate-500">Berlaku sejak 19 Desember 2026</p>
        <p className="mt-4 text-slate-700">{intro}</p>

        <div className="mt-8 space-y-8">
          {sections.map((s, i) => (
            <section key={s.heading}>
              <h2 className="text-lg font-bold text-slate-900">
                {i + 1}. {s.heading}
              </h2>
              {s.paragraphs?.map((p) => (
                <p key={p} className="mt-2 text-sm leading-6 text-slate-700">
                  {p}
                </p>
              ))}
              {s.bullets && (
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-slate-700">
                  {s.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <div className="mt-10 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-slate-700">
          <p className="font-semibold text-slate-900">Hubungi kami</p>
          <p className="mt-1">
            {company.legalName}, {company.address}. Email: {company.email}. WhatsApp:{" "}
            <a
              href={waLink("Halo pa(un)tungan, saya mau bertanya soal ketentuan layanan.")}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-emerald-700 hover:underline"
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
