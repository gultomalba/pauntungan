const steps = [
  {
    title: "Pilih layanan dan kursimu",
    desc: "Harga di katalog sudah dibagi per orang. Kamu tidak perlu mengumpulkan teman sendiri.",
  },
  {
    title: "Bayar DP 20% atau lunas",
    desc: "Bayar lewat QRIS, lalu unggah buktinya. Admin memeriksa pembayaranmu secara manual.",
  },
  {
    title: "Kami siapkan akunnya",
    desc: "Kalau kamu memilih DP, sisa 80% dibayar setelah akun siap dan sebelum akses dibuka.",
  },
  {
    title: "Akses masuk ke pesananmu",
    desc: "Setelah lunas, akses dikirim lewat halaman pesanan. Perpanjangan ditagihkan menjelang masa pakai habis.",
  },
];

export default function HowItWorks() {
  return (
    <section id="cara-kerja" className="scroll-mt-28 border-y border-[#d8d0bd] bg-[#fffdf6] py-14 sm:py-16">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#14231b]">
            Dari pesan sampai akses aktif
          </h2>
          <p className="mt-3 max-w-md leading-7 text-[#43534a]">
            Empat langkah ini selalu urut. Kamu bisa berhenti di DP dulu, lalu melunasi setelah akun benar-benar siap.
          </p>
        </div>

        <ol className="border-t-2 border-[#14231b]">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="grid grid-cols-[3rem_1fr] gap-4 border-b border-dashed border-[#b9c4b2] py-6 sm:grid-cols-[4rem_1fr]"
            >
              <span className="font-mono text-lg font-semibold text-[#024524]">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="text-lg font-extrabold text-[#14231b]">{step.title}</h3>
                <p className="mt-1 max-w-2xl leading-7 text-[#43534a]">{step.desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
