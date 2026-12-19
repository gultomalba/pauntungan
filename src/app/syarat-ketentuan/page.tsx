import type { Metadata } from "next";
import LegalArticle, { type LegalSection } from "@/components/LegalArticle";
import { company } from "@/lib/company";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan | pa(un)tungan",
  description: "Syarat dan ketentuan layanan patungan langganan digital pa(un)tungan.",
};

const sections: LegalSection[] = [
  {
    heading: "Tentang layanan",
    paragraphs: [
      `pa(un)tungan adalah layanan patungan langganan digital yang dioperasikan oleh ${company.legalName}, ${company.address}. Melalui situs ini, pelanggan memesan satu kursi pada sebuah paket layanan berlangganan yang dipakai bersama oleh beberapa pengguna. Kapasitas paket ditampilkan sebagai "Untuk N user".`,
      "Nama, logo, dan merek layanan pihak ketiga yang tampil di situs ini adalah milik pemilik merek masing-masing. Penggunaan setiap layanan pihak ketiga tunduk pada ketentuan penyedia layanan tersebut.",
    ],
  },
  {
    heading: "Akun pelanggan",
    bullets: [
      "Untuk memesan, pelanggan membuat akun dengan nama lengkap, nomor WhatsApp, email, dan kata sandi yang benar dan masih aktif.",
      "Pelanggan bertanggung jawab menjaga kerahasiaan kata sandi akunnya dan atas semua aktivitas yang terjadi melalui akun tersebut.",
      "Nomor WhatsApp dan email yang terdaftar dipakai untuk komunikasi mengenai pesanan, pelunasan, dan pengiriman akses. Pelanggan wajib memastikan nomor dan email tersebut dapat dihubungi.",
    ],
  },
  {
    heading: "Pemesanan dan harga",
    bullets: [
      "Harga yang tampil adalah harga per orang untuk periode yang tertera (per bulan atau per tahun).",
      "Satu pesanan berlaku untuk satu kursi pada layanan yang dipilih.",
      "Sebelum memesan, pelanggan wajib mencentang persetujuan atas ketentuan pembayaran. Persetujuan tersebut dicatat oleh sistem pada saat pesanan dibuat.",
      "Harga dan ketersediaan layanan dapat berubah. Harga yang berlaku untuk sebuah pesanan adalah harga yang tampil pada saat pesanan dibuat.",
    ],
  },
  {
    heading: "Pembayaran",
    bullets: [
      "Pembayaran dilakukan melalui QRIS ke rekening kami. Kami tidak menggunakan payment gateway; setiap pembayaran diverifikasi secara manual oleh admin.",
      "Pelanggan memilih salah satu cara bayar: DP 20% (sisa 80% dibayar saat akun siap) atau lunas.",
      "Nominal pembayaran memuat kode unik 1-99. Pelanggan wajib membayar tepat sesuai nominal yang ditampilkan, termasuk kode unik, agar pembayaran dapat dicocokkan.",
      "Setelah membayar, pelanggan mengunggah bukti pembayaran melalui halaman pembayaran. Pembayaran dianggap masuk setelah bukti terverifikasi oleh admin.",
      "Pembayaran tahap pertama wajib dilakukan dalam waktu 6 jam sejak pesanan dibuat. Pesanan yang melewati batas waktu tersebut dibatalkan secara otomatis.",
      "Jika bukti pembayaran ditolak, pelanggan menerima alasan penolakan dan dapat mengirim ulang bukti pembayaran dalam waktu yang diberikan.",
    ],
  },
  {
    heading: "Pelunasan dan pengiriman akses",
    bullets: [
      "Bagi pelanggan DP, sisa pembayaran sebesar 80% ditagih setelah akun siap. Admin menghubungi pelanggan melalui WhatsApp untuk pelunasan; pelunasan tidak memiliki batas waktu otomatis dan mengikuti arahan admin.",
      "Akses akun dikirim setelah pembayaran lunas terverifikasi dan akun siap.",
      "Pelanggan wajib menggunakan akses yang diterima sesuai ketentuan penyedia layanan pihak ketiga dan tidak menggunakannya untuk kegiatan yang melanggar hukum.",
    ],
  },
  {
    heading: "Pembatalan dan pengembalian dana",
    bullets: [
      "Pelanggan dapat membatalkan pesanan sendiri hanya sebelum pembayaran pertama terverifikasi.",
      "Setelah DP terverifikasi, pesanan tidak dapat dibatalkan sendiri. Jika pelanggan membatalkan atau tidak melunasi setelah DP terverifikasi, DP yang sudah dibayar hangus.",
      "Pembayaran lunas yang sudah terverifikasi tidak dapat dibatalkan sendiri. Pelanggan dapat menghubungi admin melalui WhatsApp untuk membicarakan kendala yang dihadapi.",
      "Jika kami gagal menyediakan akun untuk sebuah pesanan, seluruh pembayaran yang sudah terverifikasi untuk pesanan tersebut, termasuk DP, dikembalikan penuh. Proses pengembalian dikoordinasikan melalui WhatsApp atau email yang terdaftar.",
    ],
  },
  {
    heading: "Tabel Grup Patungan Tersedia",
    paragraphs: [
      "Situs ini menampilkan tabel Grup Patungan Tersedia yang memuat pembayaran yang sudah terverifikasi pada grup yang sedang berjalan. Nama pelanggan pada tabel tersebut disamarkan, dan hanya pelanggan yang menyetujui pencantuman yang ditampilkan. Lihat Kebijakan Privasi untuk keterangan lebih lanjut.",
    ],
  },
  {
    heading: "Perubahan ketentuan",
    paragraphs: [
      "Ketentuan ini dapat diperbarui dari waktu ke waktu. Versi yang berlaku adalah versi yang tampil di halaman ini beserta tanggal berlakunya. Pesanan yang sudah dibuat mengikuti ketentuan yang berlaku pada saat pesanan tersebut dibuat.",
    ],
  },
  {
    heading: "Hukum yang berlaku",
    paragraphs: [
      "Ketentuan ini tunduk pada hukum Republik Indonesia. Setiap perselisihan akan diupayakan diselesaikan terlebih dahulu secara musyawarah melalui kontak yang tertera di halaman ini.",
    ],
  },
];

export default function SyaratKetentuanPage() {
  return (
    <LegalArticle
      title="Syarat & Ketentuan"
      intro="Ketentuan berikut mengatur penggunaan situs dan layanan pa(un)tungan. Dengan membuat akun atau membuat pesanan, pelanggan dianggap telah membaca dan menyetujui ketentuan ini."
      sections={sections}
    />
  );
}
