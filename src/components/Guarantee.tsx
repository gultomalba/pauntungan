import { company, waLink } from "@/lib/company";

const items = [
  {
    title: "Sisa dibayar setelah akun siap",
    desc: "Kamu cukup membayar DP 20% di awal. Sisa 80% baru dibayar ketika akun sudah disiapkan.",
  },
  {
    title: "Gagal menyediakan akun, uang kembali",
    desc: "Kalau kami tidak bisa menyediakan akun yang kamu pesan, pembayaranmu dikembalikan penuh.",
  },
  {
    title: "Ada badan usaha di belakangnya",
    desc: `pa(un)tungan dioperasikan oleh ${company.legalName}, ${company.address}.`,
  },
];

export default function Guarantee() {
  return (
    <section id="garansi" className="border-t border-[#d8d0bd] bg-[#fffdf6] py-14 sm:py-16">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#14231b]">
            Kalau akunnya gagal, pembayaranmu kembali.
          </h2>
          <p className="mt-3 max-w-lg leading-7 text-[#43534a]">
            Itu janji yang paling penting di bisnis patungan. Sisanya adalah cara kami membuat pesananmu mudah dilacak.
          </p>
          <a
            href={waLink("Halo pa(un)tungan, saya mau bertanya soal garansi dan cara patungan.")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex min-h-12 items-center border-b-2 border-[#83cd11] py-3 font-bold text-[#024524] transition hover:border-[#024524]"
          >
            Tanya admin lewat WhatsApp
          </a>
        </div>

        <div className="border-t-2 border-[#14231b]">
          {items.map((item) => (
            <article key={item.title} className="border-b border-dashed border-[#b9c4b2] py-6">
              <h3 className="text-lg font-extrabold text-[#14231b]">{item.title}</h3>
              <p className="mt-1 leading-7 text-[#43534a]">{item.desc}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
