const items = [
  {
    term: "Grup yang berjalan",
    desc: "Baris pada tabel adalah pembayaran pelanggan yang sudah diverifikasi admin.",
  },
  {
    term: "DP atau lunas",
    desc: "Kolom DP menunjukkan pembayaran awal pelanggan. Sisa DP dilunasi saat akun siap.",
  },
  {
    term: "Total di bawah tabel",
    desc: "Total harga dan total pembayaran masuk dihitung dari seluruh baris dalam grup.",
  },
  {
    term: "Estimasi habis pemakaian",
    desc: "Tanggal ini adalah perkiraan akhir masa langganan grup. Tanggal pastinya mengikuti proses pengadaan akun.",
  },
];

export default function GroupExplain() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-16 pt-4">
      <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#14231b]">
            Cara membaca tabel grup
          </h2>
          <p className="mt-2 max-w-md leading-7 text-[#43534a]">
            Tabel itu bukan daftar janji. Isinya pembayaran yang sudah masuk dan diperiksa.
          </p>
        </div>
        <dl className="grid gap-x-8 sm:grid-cols-2">
          {items.map((item) => (
            <div key={item.term} className="border-t border-dashed border-[#9fb09a] py-5">
              <dt className="font-extrabold text-[#024524]">{item.term}</dt>
              <dd className="mt-1 text-sm leading-6 text-[#43534a]">{item.desc}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
