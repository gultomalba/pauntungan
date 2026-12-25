// Kategori alat kerja untuk pekerja digital. Pemetaan produk memakai
// aturan potongan slug yang transparan: kata kunci harus muncul sebagai
// potongan slug utuh, bukan potongan di tengah kata lain. Urutan
// pemeriksaan: hiburan murni dikeluarkan dulu, lalu desain dan video,
// lalu AI, lalu produktivitas. Satu produk masuk paling banyak satu
// kategori, jadi breadcrumb dan daftar kategori tidak tumpang tindih.

export type CategorySlug =
  | "ai-untuk-kerja"
  | "desain-dan-video"
  | "produktivitas-dan-kantor";

export type Category = {
  slug: CategorySlug;
  name: string;
  title: string;
  metaDescription: string;
  heading: string;
  intro: string[];
  audience: string[];
  faqs: { q: string; a: string }[];
  // Layanan pahlawan ditampilkan lebih dulu di daftar kategori.
  heroSlugs: string[];
};

export const CATEGORIES: Category[] = [
  {
    slug: "ai-untuk-kerja",
    name: "AI untuk Kerja",
    title: "Patungan AI untuk Kerja | pa(un)tungan",
    metaDescription:
      "Kursi patungan Claude, ChatGPT Plus, Gemini, dan alat AI lain untuk kerja harian. Harga per orang, DP 20% dulu, sisa setelah akun siap, refund penuh bila akun gagal disediakan.",
    heading: "Patungan AI untuk kerja, bayar bagianmu saja",
    intro: [
      "Alat AI premium sekarang jadi bagian dari kerja harian: menulis, riset, membuat kode, dan merapikan dokumen. Masalahnya, harga resminya dalam dolar dan terasa berat kalau harus ditanggung sendiri tiap bulan, apalagi bila kamu memakai lebih dari satu alat.",
      "Di halaman ini kursi patungannya dikumpulkan khusus untuk kebutuhan kerja, mulai dari Claude dan ChatGPT Plus sampai Gemini dan alat AI khusus. Harga yang tampil adalah harga satu kursi untuk satu orang. Kamu tidak perlu mencari teman patungan sendiri, kursi dan pengiriman aksesnya kami catat dalam satu pesanan.",
    ],
    audience: [
      "Programmer dan pembuat produk yang memakai Claude Code, Codex, atau Cursor tiap hari",
      "Penulis, marketer, dan kreator yang mengandalkan AI untuk draf dan riset",
      "Freelancer yang butuh akses premium stabil saat ada tenggat klien",
    ],
    faqs: [
      {
        q: "Alat AI apa yang paling cocok untuk mulai patungan?",
        a: "Untuk kerja umum, Claude dan ChatGPT Plus biasanya jadi pilihan pertama. Untuk membuat kode, lihat Claude Code, OpenAI Codex, atau Cursor. Buka halaman layanannya untuk melihat harga kursi dan cara aksesnya, lalu pilih yang paling sering kamu pakai, bukan yang paling banyak fiturnya.",
      },
      {
        q: "Apakah akun AI patungan bisa dipakai untuk kerja klien?",
        a: "Bisa, selama pemakaianmu mengikuti ketentuan layanan yang bersangkutan dan aturan grup. Perlu diingat akun bersama dipakai bergantian dengan anggota lain, jadi jangan menyimpan data klien yang sensitif di dalam akun bersama dan jangan mengganti kata sandinya.",
      },
      {
        q: "Bagaimana kalau akses AI saya bermasalah di tengah tenggat?",
        a: "Hubungi admin lewat WhatsApp dan sebutkan nama layanan serta nomor pesananmu. Admin memeriksa akunnya dan menyiapkan pengganti bila akunnya bermasalah. Kalau kami gagal menyediakan akun, pembayaranmu dikembalikan penuh.",
      },
      {
        q: "Kenapa harga kursi AI berbeda-beda?",
        a: "Harga mengikuti paket dan pola akses tiap layanan, misalnya akun bersama atau undangan ke emailmu sendiri. Harga per orang dan cara aksesnya selalu tertulis di halaman layanan sebelum kamu membayar.",
      },
    ],
    heroSlugs: [
      "claude-pro-max-ultra",
      "chatgpt-plus",
      "google-gemini",
      "claude-code",
      "claude-no-code",
      "openai-codex",
      "perplexity-pro",
      "cursor-ai-pro",
    ],
  },
  {
    slug: "desain-dan-video",
    name: "Desain dan Video",
    title: "Patungan Alat Desain dan Video | pa(un)tungan",
    metaDescription:
      "Kursi patungan Adobe, CapCut Pro, Canva, Figma, dan alat desain video lain untuk kreator dan editor. Harga per orang, DP 20% dulu, sisa setelah akun siap.",
    heading: "Patungan alat desain dan video untuk kreator",
    intro: [
      "Editor video, desainer, dan kreator konten biasanya butuh beberapa alat sekaligus: Adobe untuk pekerjaan utama, CapCut untuk video pendek, Canva atau Figma untuk desain cepat. Langganan penuh semuanya sekaligus memberatkan, terutama saat proyek sedang sepi.",
      "Halaman ini mengumpulkan kursi patungan alat desain dan video dalam satu tempat. Kamu pesan satu kursi untuk alat yang benar-benar kamu pakai, bayar DP 20% dulu, dan melunasi sisanya setelah akun siap. Aksesnya dikirim di situs setelah pembayaran terverifikasi.",
    ],
    audience: [
      "Editor video freelance yang bergantian memakai Premiere Pro dan CapCut Pro",
      "Desainer grafis dan UI yang butuh Adobe, Figma, atau Canva tiap minggu",
      "Kreator konten yang membuat thumbnail, poster, dan video pendek sendiri",
    ],
    faqs: [
      {
        q: "Saya editor video, mulai dari alat yang mana?",
        a: "Kalau pekerjaanmu kebanyakan video pendek, CapCut Pro biasanya cukup. Kalau kamu mengedit proyek klien yang lebih panjang, Adobe Premiere Pro dan After Effects lebih masuk akal. Buka halaman layanannya untuk membandingkan harga kursi dan cara aksesnya.",
      },
      {
        q: "Apakah file dan proyek saya aman di akun patungan?",
        a: "Simpan file kerja dan aset klien di penyimpananmu sendiri, bukan hanya di akun bersama. Akun patungan dipakai bersama anggota grup, jadi perlakukan sebagai alat kerja, bukan tempat arsip pribadi.",
      },
      {
        q: "Bisa patungan Canva atau Figma untuk tim kecil?",
        a: "Bisa memesan kursi sesuai kebutuhanmu. Cara aksesnya, apakah undangan ke emailmu atau akun bersama, tertulis di halaman layanan masing-masing sebelum kamu membayar.",
      },
      {
        q: "Bagaimana kalau alatnya tidak bisa dibuka saat ada revisi klien?",
        a: "Hubungi admin lewat WhatsApp dengan nama layanan dan nomor pesananmu. Admin memeriksa dan menyiapkan pengganti bila akunnya bermasalah, supaya revisimu tidak berhenti lama.",
      },
    ],
    heroSlugs: [
      "capcut-pro",
      "adobe-photoshop",
      "adobe-premiere-pro",
      "adobe-after-effects",
      "adobe-illustrator",
      "canva",
      "figma-professional-ai",
      "adobe-lightroom-cc",
    ],
  },
  {
    slug: "produktivitas-dan-kantor",
    name: "Produktivitas dan Kantor",
    title: "Patungan Alat Produktivitas dan Kantor | pa(un)tungan",
    metaDescription:
      "Kursi patungan Microsoft Office 365, LinkedIn Premium, Zoom Pro, Slack, Dropbox, dan alat kantor lain. Harga per orang, DP 20% dulu, sisa setelah akun siap.",
    heading: "Patungan alat produktivitas dan kantor",
    intro: [
      "Kerja remote dan freelance ditopang alat yang membosankan tapi wajib: Office untuk dokumen, Zoom untuk rapat, Slack untuk tim, Dropbox untuk berkas, LinkedIn untuk mencari klien dan pekerjaan. Sendiri-sendiri harganya terlihat kecil, ditumpuk setahun terasa juga.",
      "Di sini kursi patungannya dikumpulkan untuk kebutuhan kantor dan kerja remote. Harga tampil per orang, pesanan dan akses tercatat di akunmu, dan kamu bisa mulai dengan DP 20% sebelum melunasi saat akun siap.",
    ],
    audience: [
      "Karyawan remote dan freelancer yang rapat dan bertukar berkas tiap hari",
      "Pencari kerja dan profesional yang memakai LinkedIn Premium untuk melamar dan membangun jaringan",
      "Pemilik usaha kecil yang butuh alat kantor tanpa langganan penuh per orang",
    ],
    faqs: [
      {
        q: "Alat kantor apa yang paling terasa hematnya bila dipatung?",
        a: "Biasanya yang dipakai tiap hari: Microsoft Office 365 untuk dokumen, Zoom Pro untuk rapat tanpa batas waktu, dan penyimpanan seperti Dropbox atau Google One. Mulai dari yang paling sering kamu buka, bukan yang paling murah.",
      },
      {
        q: "Apakah LinkedIn Premium patungan masuk ke akun saya sendiri?",
        a: "Cara akses tiap layanan tertulis di halaman layanannya sebelum kamu membayar, termasuk apakah berupa undangan ke emailmu atau akun bersama. Baca bagian itu dulu, terutama untuk layanan yang melekat ke identitas pribadimu.",
      },
      {
        q: "Bisa pesan beberapa kursi untuk tim saya?",
        a: "Bisa, pesan kursi sesuai jumlah orangnya. Bila kebutuhan timmu khusus, tanyakan dulu ke admin lewat WhatsApp supaya grup dan cara aksesnya disiapkan dengan benar.",
      },
      {
        q: "Bagaimana pembayaran dan pengiriman aksesnya?",
        a: "Bayar lewat QRIS, DP 20% dulu atau langsung lunas. Setelah pembayaran terverifikasi admin, akses dikirim di situs dan bisa dibuka dari halaman pesananmu. Kredensial tidak dikirim lewat WhatsApp.",
      },
    ],
    heroSlugs: [
      "microsoft-office-365",
      "linkedin-premium-career",
      "zoom-pro",
      "slack-pro",
      "dropbox-plus",
      "notion-plus",
      "google-workspace-business-starter",
      "tradingview-premium",
    ],
  },
];

const ENTERTAINMENT_SEGMENTS = new Set([
  "netflix",
  "spotify",
  "youtube",
  "disney",
  "hbo",
  "vidio",
  "viu",
  "wetv",
  "crunchyroll",
  "tidal",
  "deezer",
  "paramount",
  "peacock",
  "hulu",
  "iqiyi",
  "bstation",
  "itvx",
  "vix",
  "roblox",
]);

const ENTERTAINMENT_PHRASES = ["apple music", "apple one", "apple tv"];

const DESIGN_PHRASES = [
  "adobe",
  "photoshop",
  "illustrator",
  "premiere",
  "after effects",
  "lightroom",
  "capcut",
  "canva",
  "figma",
  "envato",
  "freepik",
  "shutterstock",
  "picsart",
  "alight",
  "filmora",
  "davinci",
  "final cut",
  "coreldraw",
  "affinity",
  "procreate",
  "blender",
  "cinema 4d",
  "3ds max",
  "sketchup",
  "lumion",
  "enscape",
  "v ray",
  "vray",
  "framer",
  "webflow",
  "sketch",
  "invision",
  "zeplin",
  "dribbble",
  "behance",
  "remove bg",
  "removebg",
  "topaz",
  "indesign",
  "audition",
  "substance",
];

const AI_PHRASES = [
  "ai",
  "chatgpt",
  "claude",
  "gemini",
  "grok",
  "perplexity",
  "midjourney",
  "runway",
  "elevenlabs",
  "leonardo",
  "jasper",
  "copilot",
  "codex",
  "cursor",
  "windsurf",
  "zerogpt",
  "openai",
  "anthropic",
  "deepseek",
  "mistral",
  "hugging",
  "ideogram",
  "pika",
  "kling",
  "hailuo",
  "suno",
  "udio",
  "descript",
  "otter",
  "fireflies",
  "grammarly",
  "quillbot",
  "writesonic",
  "rytr",
  "character",
  "heygen",
  "synthesia",
  "pictory",
  "invideo",
  "fliki",
  "murf",
  "krisp",
  "tome",
  "gamma",
  "firefly",
  "devin",
  "chatllm",
  "stability",
  "dreamstudio",
  "higgsfield",
  "lovable",
  "bolt",
  "v0",
  "replit",
  "sourcegraph",
  "tabnine",
  "codeium",
  "phind",
  "poe",
  "blackbox",
];

const PRODUCTIVITY_PHRASES = [
  "office",
  "microsoft",
  "google workspace",
  "google one",
  "dropbox",
  "linkedin",
  "zoom",
  "slack",
  "notion",
  "trello",
  "asana",
  "monday",
  "clickup",
  "todoist",
  "evernote",
  "1password",
  "lastpass",
  "bitwarden",
  "nordpass",
  "nordvpn",
  "expressvpn",
  "surfshark",
  "cloudflare",
  "vercel",
  "github",
  "gitlab",
  "digitalocean",
  "hostinger",
  "smallpdf",
  "ilovepdf",
  "tradingview",
  "x premium",
  "twitter",
  "ahrefs",
  "semrush",
  "similarweb",
  "mailchimp",
  "hubspot",
  "salesforce",
  "zendesk",
  "intercom",
  "calendly",
  "loom",
  "miro",
  "airtable",
  "zapier",
  "wps",
  "bloomberg",
  "powerdrill",
];

function hasPhrase(slug: string, phrases: string[]): boolean {
  const segments = slug.split("-");
  return phrases.some((phrase) => {
    const parts = phrase.split(" ");
    return segments.some((_, i) =>
      parts.every((part, j) => segments[i + j] === part),
    );
  });
}

export function categoryForProduct(slug: string): Category | null {
  const segments = new Set(slug.split("-"));
  if ([...segments].some((segment) => ENTERTAINMENT_SEGMENTS.has(segment)))
    return null;
  if (hasPhrase(slug, ENTERTAINMENT_PHRASES)) return null;
  if (hasPhrase(slug, DESIGN_PHRASES)) return CATEGORIES[1];
  if (hasPhrase(slug, AI_PHRASES)) return CATEGORIES[0];
  if (hasPhrase(slug, PRODUCTIVITY_PHRASES)) return CATEGORIES[2];
  return null;
}

export function getCategory(slug: string): Category | null {
  return CATEGORIES.find((category) => category.slug === slug) ?? null;
}
