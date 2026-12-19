import type { Metadata } from "next";
import LegalArticle, { type LegalSection } from "@/components/LegalArticle";
import { company } from "@/lib/company";

export const metadata: Metadata = {
  title: "Kebijakan Privasi | pa(un)tungan",
  description: "Kebijakan privasi pa(un)tungan: data yang dikumpulkan, tujuan penggunaan, dan hak pelanggan.",
};

const sections: LegalSection[] = [
  {
    heading: "Pengendali data",
    paragraphs: [
      `Kebijakan ini menjelaskan bagaimana ${company.legalName} ("kami") mengumpulkan, menggunakan, menyimpan, dan melindungi data pribadi pelanggan situs pa(un)tungan, sesuai Undang-Undang Pelindungan Data Pribadi (UU PDP).`,
    ],
  },
  {
    heading: "Data yang kami kumpulkan",
    bullets: [
      "Data akun: nama lengkap, alamat email, dan nomor WhatsApp yang diberikan saat pendaftaran. Kata sandi dikelola oleh layanan autentikasi dan tidak dapat kami lihat.",
      "Data pesanan: layanan yang dipesan, nominal, cara bayar (DP atau lunas), status pembayaran, dan waktu persetujuan ketentuan.",
      "Bukti pembayaran: foto atau tangkapan layar bukti pembayaran yang diunggah pelanggan.",
      "Data teknis dasar yang diperlukan agar situs dan sesi login berfungsi.",
    ],
  },
  {
    heading: "Tujuan penggunaan data",
    bullets: [
      "Membuat dan mengelola akun pelanggan.",
      "Memproses pesanan serta mencocokkan dan memverifikasi pembayaran.",
      "Menghubungi pelanggan mengenai pesanan, pelunasan, pengiriman akses, dan perpanjangan, terutama melalui WhatsApp dan email yang terdaftar.",
      "Menampilkan nama yang sudah disamarkan pada tabel Grup Patungan Tersedia, hanya bagi pelanggan yang menyetujui pencantuman tersebut.",
      "Menjaga keamanan layanan dan mencegah penyalahgunaan.",
    ],
  },
  {
    heading: "Penyimpanan dan pihak yang memproses data",
    paragraphs: [
      "Data disimpan pada layanan basis data, autentikasi, dan penyimpanan berkas Supabase, serta situs dihosting pada Vercel. Bukti pembayaran disimpan pada ruang penyimpanan privat: berkas hanya dapat diakses oleh pemilik akun dan admin, dan admin membukanya melalui tautan sementara.",
      "Kami tidak menjual data pribadi pelanggan. Data hanya dibagikan sejauh diperlukan untuk menjalankan layanan, misalnya kepada penyedia infrastruktur di atas, atau apabila diwajibkan oleh hukum.",
    ],
  },
  {
    heading: "Jangka waktu penyimpanan",
    paragraphs: [
      "Data pribadi disimpan selama akun pelanggan aktif dan selama diperlukan untuk menyelesaikan transaksi serta memenuhi kewajiban hukum yang berlaku. Bukti pembayaran disimpan sebagai catatan transaksi.",
    ],
  },
  {
    heading: "Hak pelanggan",
    paragraphs: [
      "Sesuai UU PDP, pelanggan berhak mengakses, memperbaiki, dan meminta penghapusan data pribadinya, menarik persetujuan yang pernah diberikan (termasuk persetujuan pencantuman nama tersamar pada tabel grup), serta mengajukan keberatan atas pemrosesan data tertentu. Permintaan dapat disampaikan melalui email atau WhatsApp yang tertera di halaman ini, dan akan kami tindaklanjuti setelah identitas pemohon terverifikasi.",
    ],
  },
  {
    heading: "Penyimpanan sesi (cookies)",
    paragraphs: [
      "Situs ini menggunakan penyimpanan sesi yang diperlukan untuk proses masuk (login) dan keamanan akun. Situs ini tidak memasang cookie iklan atau analitik pihak ketiga.",
    ],
  },
  {
    heading: "Keamanan",
    paragraphs: [
      "Akses ke data dibatasi melalui aturan akses basis data: pelanggan hanya dapat melihat data miliknya sendiri, dan fungsi yang berkaitan dengan pembayaran hanya dapat dijalankan oleh admin. Meskipun demikian, tidak ada sistem yang sepenuhnya bebas risiko; pelanggan wajib menjaga kerahasiaan kata sandi akunnya.",
    ],
  },
  {
    heading: "Perubahan kebijakan",
    paragraphs: [
      "Kebijakan ini dapat diperbarui dari waktu ke waktu. Versi yang berlaku adalah versi yang tampil di halaman ini beserta tanggal berlakunya. Perubahan yang bersifat material akan diupayakan untuk diberitahukan melalui situs atau kontak yang terdaftar.",
    ],
  },
];

export default function PrivasiPage() {
  return (
    <LegalArticle
      title="Kebijakan Privasi"
      intro="Kami menghargai privasi pelanggan. Kebijakan berikut menjelaskan data apa saja yang kami proses dan untuk tujuan apa."
      sections={sections}
    />
  );
}
