import { ListChecks, Wallet, Users, KeyRound } from "lucide-react";

const steps = [
  { icon: ListChecks, title: "Pilih layanan", desc: "Pilih layanan yang kamu mau dari katalog. Harga yang tampil adalah bagian per orang." },
  { icon: Wallet, title: "Bayar DP atau lunas", desc: "Pilih DP 20% atau bayar lunas lewat QRIS, lalu unggah bukti. Pembayaranmu kami verifikasi manual." },
  { icon: Users, title: "Akun disiapkan", desc: "Kami menyiapkan akun langgananmu. Pelanggan DP melunasi sisa 80% saat akun siap." },
  { icon: KeyRound, title: "Akses dikirim", desc: "Setelah lunas, akses akun dikirim ke kamu. Menjelang jatuh tempo, kamu menerima tagihan perpanjangan." },
];

export default function HowItWorks() {
  return (
    <section id="cara-kerja" className="bg-white py-14">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="text-center text-2xl font-bold text-slate-900">Cara patungan di pa(un)tungan</h2>
        <p className="mt-1 text-center text-sm text-slate-500">
          Dari memilih layanan sampai akses aktif, tanpa perlu mencari teman patungan sendiri.
        </p>
        <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className="rounded-xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">
                  {i + 1}
                </span>
                <s.icon size={22} className="text-emerald-700" />
              </div>
              <h3 className="mt-4 font-semibold text-slate-900">{s.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{s.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}