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
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="text-center text-3xl font-extrabold tracking-tight text-[#14231b] sm:text-4xl">
          Cara pesan di{" "}
          <span className="font-extrabold tracking-tight text-[#024524]">
            pa<span className="text-[#83cd11]">(un)</span>tungan
          </span>
        </h2>
        <p className="mx-auto mt-6 w-fit max-w-full whitespace-nowrap rounded-md border border-[#9fb09a] bg-white px-2 py-3 text-center text-[clamp(8px,2.35vw,14px)] leading-6 text-[#14231b] sm:px-4">
          Pesan produknya, bayar pesanan mu, kami temukan teman patungannya.
        </p>

        <ol className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="border border-[#d8d0bd] bg-white p-4 sm:p-6"
            >
              <div className="flex items-baseline gap-3">
                <span className="shrink-0 font-mono text-lg font-semibold text-[#024524]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="text-base font-extrabold text-[#14231b] sm:text-lg">{step.title}</h3>
              </div>
              <p className="mt-2 text-sm leading-6 text-[#43534a] sm:leading-7">{step.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
