// Benefit per produk, ditampilkan di kartu "Informasi Produk" halaman
// detail. Produk Populer dan yang dikenal luas ditulis eksplisit;
// sisanya mengikuti kategori layanannya (dikenali dari keterangan
// produk) supaya semua produk tetap punya benefit yang masuk akal.
// Hindari klaim angka spesifik (kuota/kapasitas) yang belum tentu
// sama dengan paket yang benar-benar disediakan.

import { getProductDescription } from "@/lib/productDescriptions";

const BENEFITS: Record<string, string[]> = {
  // 38 produk Populer
  "adobe-after-effects": [
    "Buat animasi dan efek visual video tingkat profesional",
    "Template dan preset motion graphic siap pakai",
    "Integrasi mulus dengan Premiere Pro dan Photoshop",
    "Hasil render berkualitas tinggi untuk konten promosi",
  ],
  "adobe-illustrator": [
    "Desain vektor untuk logo, ikon, dan ilustrasi",
    "Hasil tajam di segala ukuran tanpa pecah",
    "Alat tipografi dan pewarnaan lengkap",
    "Cocok untuk kebutuhan cetak maupun digital",
  ],
  "adobe-lightroom-cc": [
    "Edit foto dengan preset dan penyesuaian warna lengkap",
    "Kelola dan sinkronkan foto lewat cloud",
    "Edit di HP, tablet, dan komputer",
    "Hasil foto lebih rapi untuk portofolio dan media sosial",
  ],
  "adobe-photoshop": [
    "Edit dan retouch foto tingkat profesional",
    "Alat desain grafis lengkap untuk poster dan konten",
    "Fitur AI untuk mempercepat pekerjaan edit",
    "Standar industri untuk desainer dan fotografer",
  ],
  "adobe-premiere-pro": [
    "Edit video profesional untuk YouTube dan film pendek",
    "Timeline multi-kamera dan koreksi warna lengkap",
    "Integrasi dengan After Effects dan Audition",
    "Ekspor video berkualitas tinggi berbagai format",
  ],
  "apple-music": [
    "Streaming jutaan lagu tanpa iklan",
    "Unduh lagu untuk didengar offline",
    "Playlist dan rekomendasi sesuai selera",
    "Kualitas audio jernih di semua perangkat Apple dan Android",
  ],
  "audiobooks": [
    "Dengarkan buku audio di mana saja",
    "Koleksi judul fiksi dan nonfiksi beragam",
    "Putar offline saat perjalanan",
    "Kecepatan putar bisa diatur sesuai kenyamanan",
  ],
  "capcut-pro": [
    "Buka kunci semua fitur dan materi Pro",
    "Edit dengan template premium siap pakai",
    "Efek visual dan transisi eksklusif",
    "Ekspor video tanpa watermark",
    "Penyimpanan cloud untuk proyek editmu",
  ],
  "chatgpt-plus": [
    "Akses model AI terbaru yang lebih pintar dan cepat",
    "Bantu menulis, belajar, dan coding sehari-hari",
    "Analisis dokumen dan gambar",
    "Prioritas akses saat jam ramai",
  ],
  "claude-code": [
    "Asisten AI untuk menulis dan memperbaiki kode",
    "Paham konteks proyek dan file yang sedang dikerjakan",
    "Bantu debugging dan menjelaskan error",
    "Percepat pengembangan aplikasi dari terminal",
  ],
  "claude-no-code": [
    "Buat aplikasi dan otomatisasi tanpa coding rumit",
    "Dibantu AI menyusun alur dan tampilan",
    "Cocok untuk validasi ide dengan cepat",
    "Hemat waktu dibanding bangun dari nol",
  ],
  "claude-pro-max-ultra": [
    "Batas penggunaan AI jauh lebih longgar",
    "Model tercanggih untuk tugas kompleks",
    "Analisis dokumen panjang lebih leluasa",
    "Prioritas akses untuk pekerjaan intensif",
  ],
  "cloudflare-pro": [
    "Website lebih cepat dengan CDN global",
    "Perlindungan dari serangan dan bot berbahaya",
    "Analitik dan optimasi performa situs",
    "SSL dan keamanan tambahan untuk domainmu",
  ],
  "dropbox-family": [
    "Penyimpanan cloud untuk seluruh keluarga",
    "Bagikan file dan folder dengan mudah",
    "Sinkron otomatis antarperangkat",
    "Riwayat versi file untuk jaga-jaga",
  ],
  "dropbox-plus": [
    "Penyimpanan cloud besar untuk file penting",
    "Sinkron otomatis antarperangkat",
    "Bagikan file lewat tautan aman",
    "Pulihkan file yang terhapus atau berubah",
  ],
  "duolingo": [
    "Belajar bahasa dengan pelajaran singkat harian",
    "Tanpa iklan dan nyawa tak terbatas",
    "Latihan mendengar, membaca, dan berbicara",
    "Pantau progres dan jaga streak belajarmu",
  ],
  "google-gemini": [
    "Asisten AI Google untuk menulis dan riset",
    "Terintegrasi dengan Gmail, Docs, dan Drive",
    "Analisis dokumen dan gambar",
    "Bantu brainstorming ide lebih cepat",
  ],
  "google-workspace-business-starter": [
    "Email bisnis dengan domain sendiri",
    "Drive, Docs, Sheets, dan Meet untuk tim",
    "Kolaborasi dokumen secara real-time",
    "Kelola pengguna dari konsol admin",
  ],
  "kompas-id-premium": [
    "Akses artikel premium Kompas.id tanpa batas",
    "Berita dan analisis mendalam setiap hari",
    "Baca nyaman di HP dan komputer",
    "Arsip dan rubrik khusus pelanggan",
  ],
  "lemonaide": [
    "Akses fitur premium untuk kebutuhan harianmu",
    "Pengalaman pakai lebih leluasa tanpa batas gratisan",
    "Fitur lengkap untuk produktivitas dan hiburan",
  ],
  "linkedin-learning": [
    "Ribuan kursus bisnis, teknologi, dan kreatif",
    "Belajar dari praktisi dan ahli industri",
    "Sertifikat penyelesaian untuk profil LinkedIn",
    "Unduh materi untuk belajar offline",
  ],
  "linkedin-premium-business": [
    "Lihat siapa yang mengunjungi profilmu",
    "InMail untuk menghubungi profesional lain",
    "Wawasan bisnis dan perusahaan lebih dalam",
    "Bangun jaringan dan peluang kerja lebih luas",
  ],
  "linkedin-premium-career": [
    "Tampil lebih menonjol di pencarian perekrut",
    "InMail untuk menghubungi perekrut langsung",
    "Lihat siapa yang mengunjungi profilmu",
    "Wawasan lowongan dan perbandingan pelamar",
  ],
  "microsoft-office-365": [
    "Word, Excel, dan PowerPoint versi lengkap",
    "Penyimpanan OneDrive untuk file penting",
    "Selalu dapat versi aplikasi terbaru",
    "Kerja bareng dokumen secara real-time",
  ],
  "netflix": [
    "Streaming film dan serial populer tanpa iklan",
    "Tonton di HP, tablet, laptop, dan TV",
    "Unduh tontonan untuk mode offline",
    "Rekomendasi sesuai selera tontonanmu",
  ],
  "openai-codex": [
    "Asisten AI khusus untuk pemrograman",
    "Tulis, perbaiki, dan jelaskan kode lebih cepat",
    "Bantu menyelesaikan tugas coding berulang",
    "Cocok untuk developer dan pelajar pemrograman",
  ],
  "pdf-ai": [
    "Tanya jawab isi dokumen PDF dengan AI",
    "Ringkas dokumen panjang dalam sekejap",
    "Hemat waktu membaca laporan dan jurnal",
    "Cocok untuk pelajar dan profesional",
  ],
  "slack-pro": [
    "Riwayat pesan tim tanpa batas waktu",
    "Huddle dan panggilan grup untuk diskusi cepat",
    "Integrasi dengan banyak aplikasi kerja",
    "Kanal rapi untuk setiap proyek dan tim",
  ],
  "smallpdf": [
    "Kompres, gabung, dan ubah format PDF online",
    "Edit dan tanda tangani dokumen PDF",
    "Tanpa batas dokumen seperti versi gratis",
    "Cepat, langsung dari browser",
  ],
  "spotify": [
    "Dengarkan musik tanpa iklan",
    "Unduh lagu untuk mode offline",
    "Playlist dan rekomendasi sesuai selera",
    "Kualitas audio lebih jernih",
  ],
  "super-grok": [
    "Akses AI Grok dengan batas lebih longgar",
    "Jawaban cepat untuk riset dan brainstorming",
    "Analisis teks dan gambar",
    "Prioritas akses saat ramai",
  ],
  "tradingview-premium": [
    "Grafik dan indikator teknikal terlengkap",
    "Alert harga dan kondisi pasar lebih banyak",
    "Data pasar real-time untuk analisis serius",
    "Tanpa iklan, fokus penuh ke chart",
  ],
  "udemy-personal-plan": [
    "Akses ribuan kursus dalam satu langganan",
    "Belajar keterampilan baru kapan saja",
    "Materi dari instruktur berpengalaman",
    "Sertifikat untuk portofolio dan karier",
  ],
  "vercel-pro": [
    "Deploy website cepat dengan jaringan global",
    "Preview deployment untuk setiap perubahan",
    "Analitik dan pemantauan performa situs",
    "Cocok untuk proyek dan tim yang berkembang",
  ],
  "x-premium": [
    "Centang verifikasi dan jangkauan lebih luas",
    "Edit postingan dan unggah video lebih panjang",
    "Pengalaman tanpa iklan yang mengganggu",
    "Fitur eksklusif untuk kreator dan profesional",
  ],
  "youtube-premium": [
    "Nonton YouTube tanpa iklan",
    "Putar video di latar belakang",
    "Unduh video untuk ditonton offline",
    "Termasuk YouTube Music Premium",
  ],
  "zerogpt": [
    "Deteksi teks buatan AI dengan cepat",
    "Periksa keaslian tulisan dan tugas",
    "Laporan hasil pemeriksaan yang jelas",
    "Cocok untuk pendidik, penulis, dan editor",
  ],
  "zoom-pro": [
    "Rapat video dengan durasi lebih panjang",
    "Rekam rapat ke cloud",
    "Kontrol host dan keamanan rapat lengkap",
    "Cocok untuk tim, kelas, dan webinar kecil",
  ],
  // Lainnya yang dikenal luas
  "canva": [
    "Semua template dan elemen premium terbuka",
    "Hapus latar belakang gambar sekali klik",
    "Brand kit untuk konsistensi desain",
    "Ekspor desain berkualitas tinggi",
  ],
  "disney-hotstar": [
    "Streaming film dan serial Disney, Marvel, dan Pixar",
    "Tonton di berbagai perangkat",
    "Unduh untuk mode offline",
    "Profil terpisah untuk tiap anggota keluarga",
  ],
  "expressvpn": [
    "Koneksi internet lebih privat dan aman",
    "Server cepat di banyak negara",
    "Aman saat memakai Wi-Fi publik",
    "Aplikasi mudah di HP dan komputer",
  ],
  "nordvpn-plus": [
    "Koneksi internet lebih privat dan aman",
    "Server cepat di banyak negara",
    "Perlindungan dari pelacak dan iklan",
    "Aplikasi mudah di semua perangkat",
  ],
  "notion-plus": [
    "Catatan dan dokumen tim tanpa batas blok",
    "Riwayat versi halaman lebih panjang",
    "Kelola proyek dan wiki dalam satu tempat",
    "Kolaborasi real-time dengan tim",
  ],
  "midjourney": [
    "Buat gambar dari deskripsi teks dengan AI",
    "Hasil visual berkualitas tinggi dan artistik",
    "Cocok untuk ilustrasi, konsep, dan konten",
    "Eksperimen gaya gambar tanpa batas ide",
  ],
  "coursera-plus": [
    "Akses ribuan kursus dari universitas ternama",
    "Sertifikat untuk karier dan portofolio",
    "Belajar fleksibel sesuai jadwalmu",
    "Materi bisnis, teknologi, dan data",
  ],
  "grammarly-premium": [
    "Periksa tata bahasa dan ejaan bahasa Inggris",
    "Saran gaya tulisan yang lebih jelas",
    "Deteksi nada tulisan sebelum dikirim",
    "Bekerja di browser dan aplikasi dokumen",
  ],
  "1password-family": [
    "Simpan kata sandi keluarga dengan aman",
    "Bagikan login penting ke anggota keluarga",
    "Isi otomatis saat masuk ke akun",
    "Peringatan kata sandi lemah atau bocor",
  ],
};

const CATEGORY_RULES: [RegExp, string[]][] = [
  [/vpn|privasi|keamanan koneksi/i, [
    "Koneksi internet lebih privat dan aman",
    "Aman saat memakai Wi-Fi publik",
    "Server di berbagai lokasi untuk koneksi stabil",
    "Aplikasi mudah di HP dan komputer",
  ]],
  [/kata sandi|password|antivirus|keamanan|melindungi|perlindungan/i, [
    "Perlindungan ekstra untuk akun dan perangkatmu",
    "Data penting tersimpan lebih aman",
    "Peringatan saat ada ancaman terdeteksi",
    "Tenang beraktivitas online setiap hari",
  ]],
  [/streaming|film|serial|anime|tontonan|video Jepang|hiburan/i, [
    "Streaming tanpa iklan yang mengganggu",
    "Tonton di HP, tablet, laptop, dan TV",
    "Unduh tontonan untuk mode offline",
    "Koleksi tayangan selalu diperbarui",
  ]],
  [/musik|lagu|podcast|audio/i, [
    "Dengarkan tanpa iklan",
    "Unduh untuk didengar offline",
    "Rekomendasi sesuai selera",
    "Kualitas audio lebih jernih",
  ]],
  [/belajar|kursus|kelas|bahasa|pelajaran|edukasi|akademi|ujian|sertifikat/i, [
    "Materi belajar lengkap dan terstruktur",
    "Belajar fleksibel kapan saja dan di mana saja",
    "Pantau progres belajarmu",
    "Bekal keterampilan untuk karier dan masa depan",
  ]],
  [/berita|artikel|jurnal|majalah|koran|informasi/i, [
    "Akses artikel dan berita premium tanpa batas",
    "Analisis mendalam dari redaksi tepercaya",
    "Baca nyaman di HP dan komputer",
    "Selalu update dengan isu terbaru",
  ]],
  [/penyimpanan|cloud|file|berkas|cadangan|backup/i, [
    "Simpan file penting dengan aman di cloud",
    "Sinkron otomatis antarperangkat",
    "Bagikan file lewat tautan dengan mudah",
    "Akses berkas dari mana saja",
  ]],
  [/desain|foto|gambar|ilustrasi|grafis|vektor|edit/i, [
    "Alat dan materi premium terbuka penuh",
    "Hasil karya lebih rapi dan profesional",
    "Template siap pakai menghemat waktu",
    "Ekspor berkualitas tinggi untuk dibagikan",
  ]],
  [/video|animasi|motion/i, [
    "Fitur edit premium terbuka penuh",
    "Efek dan template siap pakai",
    "Ekspor video berkualitas tinggi",
    "Hasil konten lebih menarik untuk penonton",
  ]],
  [/game|permainan|bermain/i, [
    "Konten dan fitur premium untuk pemain",
    "Pengalaman bermain lebih seru",
    "Akses koleksi game dan bonus eksklusif",
    "Main nyaman di perangkat favoritmu",
  ]],
  [/AI|kecerdasan buatan|chatbot|asisten/i, [
    "Akses fitur AI premium yang lebih canggih",
    "Selesaikan tugas lebih cepat dengan bantuan AI",
    "Batas penggunaan lebih longgar",
    "Cocok untuk kerja, belajar, dan kreasi",
  ]],
  [/email|surat elektronik/i, [
    "Email profesional dengan domain sendiri",
    "Kelola komunikasi bisnis lebih rapi",
    "Penyimpanan dan keamanan email terjaga",
    "Akses dari HP dan komputer",
  ]],
  [/proyek|tim|kolaborasi|rapat|dokumen|catatan|produktivitas|kerja/i, [
    "Fitur kolaborasi tim lebih lengkap",
    "Kelola pekerjaan lebih rapi dalam satu tempat",
    "Akses dari berbagai perangkat",
    "Hemat waktu untuk fokus ke pekerjaan utama",
  ]],
];

const DEFAULT_BENEFITS: string[] = [
  "Akses fitur premium tanpa batas versi gratis",
  "Pengalaman pakai lebih leluasa dan nyaman",
  "Aktif selama masa langganan patunganmu",
  "Dibantu admin bila ada kendala akses",
];

export function getProductBenefits(slug: string, name: string): string[] {
  const exact = BENEFITS[slug];
  if (exact) return exact;
  const haystack = `${slug} ${name} ${getProductDescription(slug, name)}`;
  for (const [pattern, benefits] of CATEGORY_RULES) {
    if (pattern.test(haystack)) return benefits;
  }
  return DEFAULT_BENEFITS;
}
