const steps = [
  {
    title: "Pilih produk yang kamu mau",
    desc: "Klik produk di katalog. Harga yang tampil adalah harga untuk 1 orang.",
  },
  {
    title: "Bayar DP 20% atau lunasi langsung",
    desc: "Bayar pakai QRIS, unggah bukti pembayaran, nanti akan admin verifikasi.",
  },
  {
    title: "Kami siapkan akunnya",
    desc: "Bayar DP? Kami kabari saat akun siap, kamu lunasi, akses kami kirim. Bayar lunas? Tinggal tunggu kursinya penuh, akses kami kirim begitu siap.",
  },
  {
    title: "Terima aksesnya, langsung pakai",
    desc: "Setelah siap, akses akun kami berikan melalui email, WhatsApp, dan muncul di halaman Pesanan di akun pa(un)tungan kamu.",
  },
];

export default function HowItWorks() {
  return (
    <section id="cara-kerja" className="scroll-mt-28 border-y border-[#d8d0bd] bg-[#fffdf6] py-14 sm:py-16">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#14231b]">
            Gini cara pesannya
          </h2>
          <p className="mt-3 max-w-md leading-7 text-[#43534a]">
            Kamu pesan produknya, bayar pesanan produk kamu, kami carikan teman patungan dan akunnya.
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
