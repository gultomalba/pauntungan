import { Table2, BadgePercent, Calculator, CalendarClock } from "lucide-react";

const items = [
  { icon: Table2, title: "Lihat grup yang berjalan", desc: "Tabel menampilkan pembayaran yang sudah kami verifikasi di grup yang sedang berjalan: produk dan harganya." },
  { icon: BadgePercent, title: "DP atau lunas", desc: "Kolom DP menunjukkan apakah pelanggan membayar DP 20% atau langsung lunas. Pelanggan DP melunasi sisanya saat akun siap." },
  { icon: Calculator, title: "Total di bagian bawah", desc: "Total harga produk dan total DP/pembayaran masuk dihitung dari semua baris di grup itu." },
  { icon: CalendarClock, title: "Estimasi masa pakai", desc: "Tanggal estimasi habis pemakaian adalah perkiraan akhir periode langganan grup, dan bisa berubah mengikuti proses pengadaan." },
];

export default function GroupExplain() {
  return (
    <section className="bg-white py-14">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="text-center text-2xl font-bold text-slate-900">Penjelasan Grup Patungan Tersedia</h2>
        <p className="mt-1 text-center text-sm text-slate-500">Cara membaca tabel grup di atas.</p>
        <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((s, i) => (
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