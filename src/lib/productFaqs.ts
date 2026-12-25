import { company } from "@/lib/company";

// Satu sumber FAQ produk untuk tampilan halaman dan schema FAQPage,
// supaya isi yang dibaca Google sama persis dengan yang dilihat pembeli.
export function getProductFaqs(
  name: string,
  deliveryType: string | null,
): { q: string; a: string }[] {
  const accessAnswer =
    deliveryType === "invite"
      ? `Setelah pembayaranmu terverifikasi admin, undangan ${name} dikirim ke email yang kamu daftarkan. Terima undangannya, lalu aksesmu aktif di akunmu sendiri. Kamu juga bisa melihat statusnya dari halaman pesanan setelah masuk akun pa(un)tungan.`
      : deliveryType === "activation_link"
        ? `Setelah pembayaranmu terverifikasi admin, link aktivasi ${name} kami kirim langsung di situs ini dan bisa kamu buka dari halaman pesanan setelah masuk akun. Klik linknya untuk mengaktifkan aksesmu.`
        : deliveryType === "manual"
          ? `Setelah pembayaranmu terverifikasi admin, akses ${name} kami siapkan dan kirim langsung di situs ini. Kamu bisa membukanya dari halaman pesanan setelah masuk akun. Kalau ada langkah tambahan, admin akan memandumu lewat WhatsApp.`
          : `Setelah pembayaranmu terverifikasi admin, kredensial akun bersama ${name} kami kirim langsung di situs ini. Kamu bisa membukanya dari halaman pesanan setelah masuk akun pa(un)tungan. Kredensial tidak kami kirim lewat WhatsApp.`;
  const passwordAnswer =
    deliveryType === "invite"
      ? `Karena akses ${name} masuk ke akunmu sendiri lewat undangan, kata sandi akunmu tetap kamu yang pegang. Jangan bagikan kata sandimu ke siapa pun, termasuk admin. Admin tidak pernah memintanya.`
      : `Tidak boleh. Akun ${name} ini dipakai bersama anggota grup lain, jadi mengganti kata sandi akan mengeluarkan anggota lain dan aksesmu bisa dicabut. Kalau kamu butuh akun pribadi yang kata sandinya bebas kamu atur, hubungi admin lewat WhatsApp untuk dibantu carikan pilihan lain.`;

  return [
    {
      q: `Bagaimana cara mendapatkan akses ${name} setelah membayar?`,
      a: accessAnswer,
    },
    {
      q: `Apakah saya bisa mengganti kata sandi akun ${name} setelah bergabung?`,
      a: passwordAnswer,
    },
    {
      q: `Ke mana saya harus melapor jika akses ${name} mengalami kendala login?`,
      a: `Hubungi admin lewat WhatsApp ${company.whatsappDisplay} dan sebutkan nama layanan serta nomor pesananmu. Jangan mengubah pengaturan akun sendiri. Admin akan memeriksa dan, kalau akunnya bermasalah, menyiapkan penggantinya untukmu.`,
    },
    {
      q: `Metode pembayaran apa saja yang bisa dipakai untuk memesan slot ${name}?`,
      a: `Pembayaran lewat QRIS, bisa dipindai dari aplikasi bank atau dompet digital apa pun. Kamu bisa bayar DP 20% dulu lalu melunasi sisanya saat akun siap, atau langsung bayar lunas. Nominalnya memuat kode unik 1-99 supaya pembayaranmu mudah kami cocokkan, dan batas pembayaran pertama 6 jam sejak pesanan dibuat.`,
    },
    {
      q: `Kapan masa berlaku ${name} mulai dihitung, dan bagaimana jika akun tidak bisa disediakan?`,
      a: `Masa berlaku dihitung sejak akses dikirim ke kamu, bukan sejak kamu membayar. Kalau kami gagal menyediakan akun, pembayaran atau DP kamu dikembalikan penuh.`,
    },
    {
      q: `Bagaimana cara memperpanjang langganan ${name} setelah masa berlakunya habis?`,
      a: `Perpanjangan dilakukan lewat pesanan baru untuk ${name} sebelum masa berlakumu habis, supaya kursimu di grup berikutnya aman. Akses lama tidak diperpanjang otomatis, jadi jangan menunggu sampai benar-benar habis.`,
    },
  ];
}
