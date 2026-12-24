// Logo otomatis dari favicon domain resmi merek, berdasarkan kata kunci pada
// nama produk. Dipakai bila kolom products.logo_url kosong; logo_url manual
// selalu menang. Urutan penting: kata kunci yang lebih spesifik di atas.
// Tambahkan baris baru di sini untuk memperluas cakupan merek.
const BRAND_DOMAINS: [keyword: string, domain: string][] = [
  ["adobe", "adobe.com"],
  ["apple music", "music.apple.com"],
  ["apple tv", "tv.apple.com"],
  ["icloud", "icloud.com"],
  ["apple", "apple.com"],
  ["audiobooks", "audiobooks.com"],
  ["capcut", "capcut.com"],
  ["chatgpt", "chatgpt.com"],
  ["claude", "claude.ai"],
  ["cloudflare", "cloudflare.com"],
  ["dropbox", "dropbox.com"],
  ["duolingo", "duolingo.com"],
  ["gemini", "gemini.google.com"],
  ["google workspace", "workspace.google.com"],
  ["google", "google.com"],
  ["kompas", "kompas.id"],
  ["lemonaide", "lemonaide.ai"],
  ["linkedin", "linkedin.com"],
  ["github", "github.com"],
  ["microsoft", "microsoft.com"],
  ["netflix", "netflix.com"],
  ["openai", "openai.com"],
  ["pdf ai", "pdf.ai"],
  ["slack", "slack.com"],
  ["smallpdf", "smallpdf.com"],
  ["spotify", "spotify.com"],
  ["grok", "grok.com"],
  ["tradingview", "tradingview.com"],
  ["udemy", "udemy.com"],
  ["vercel", "vercel.com"],
  ["x premium", "x.com"],
  ["youtube", "youtube.com"],
  ["zerogpt", "zerogpt.com"],
  ["zoom", "zoom.us"],
  ["1password", "1password.com"],
  ["ahrefs", "ahrefs.com"],
  ["airtable", "airtable.com"],
  ["amazon prime", "primevideo.com"],
  ["amazon", "amazon.com"],
  ["asana", "asana.com"],
  ["audible", "audible.com"],
  ["autodesk", "autodesk.com"],
  ["avast", "avast.com"],
  ["avg", "avg.com"],
  ["babbel", "babbel.com"],
  ["bitwarden", "bitwarden.com"],
  ["blinkist", "blinkist.com"],
  ["calm", "calm.com"],
  ["canva", "canva.com"],
  ["catchplay", "catchplay.com"],
  ["character.ai", "character.ai"],
  ["chatpdf", "chatpdf.com"],
  ["askyourpdf", "askyourpdf.com"],
  ["codecademy", "codecademy.com"],
  ["copy.ai", "copy.ai"],
  ["coursera", "coursera.org"],
  ["crunchyroll", "crunchyroll.com"],
  ["cursor", "cursor.com"],
  ["datacamp", "datacamp.com"],
  ["deezer", "deezer.com"],
  ["discord", "discord.com"],
  ["disney", "disneyplus.com"],
  ["elevenlabs", "elevenlabs.io"],
  ["evernote", "evernote.com"],
  ["expressvpn", "expressvpn.com"],
  ["figma", "figma.com"],
  ["filmora", "filmora.wondershare.com"],
  ["frase", "frase.io"],
  ["grammarly", "grammarly.com"],
  ["headspace", "headspace.com"],
  ["hulu", "hulu.com"],
  ["iqiyi", "iq.com"],
  ["jasper", "jasper.ai"],
  ["jetbrains", "jetbrains.com"],
  ["kaspersky", "kaspersky.com"],
  ["kindle", "amazon.com"],
  ["lastpass", "lastpass.com"],
  ["leetcode", "leetcode.com"],
  ["malwarebytes", "malwarebytes.com"],
  ["masterclass", "masterclass.com"],
  ["mcafee", "mcafee.com"],
  ["midjourney", "midjourney.com"],
  ["mola", "mola.tv"],
  ["mozilla", "mozilla.org"],
  ["moz pro", "moz.com"],
  ["myfitnesspal", "myfitnesspal.com"],
  ["netlify", "netlify.com"],
  ["nordvpn", "nordvpn.com"],
  ["norton", "norton.com"],
  ["notion", "notion.so"],
  ["obsidian", "obsidian.md"],
  ["onedrive", "onedrive.live.com"],
  ["paramount", "paramountplus.com"],
  ["perplexity", "perplexity.ai"],
  ["pluralsight", "pluralsight.com"],
  ["poe by quora", "poe.com"],
  ["proton", "proton.me"],
  ["quizlet", "quizlet.com"],
  ["quillbot", "quillbot.com"],
  ["rakuten viki", "viki.com"],
  ["replit", "replit.com"],
  ["restream", "restream.io"],
  ["runway", "runwayml.com"],
  ["rytr", "rytr.me"],
  ["scribd", "scribd.com"],
  ["semrush", "semrush.com"],
  ["sketchup", "sketchup.com"],
  ["skillshare", "skillshare.com"],
  ["strava", "strava.com"],
  ["streamyard", "streamyard.com"],
  ["surfer", "surferseo.com"],
  ["surfshark", "surfshark.com"],
  ["telegram", "telegram.org"],
  ["tempo premium", "tempo.co"],
  ["tidal", "tidal.com"],
  ["todoist", "todoist.com"],
  ["twitch", "twitch.tv"],
  ["vidio", "vidio.com"],
  ["viu", "viu.com"],
  ["wetv", "wetv.vip"],
  ["windsurf", "windsurf.com"],
  ["wps office", "wps.com"],
  ["writesonic", "writesonic.com"],
];

// layanan favicon Google
const FAVICON_HOST = ["www", "google", "com"].join(".");

export function autoLogoUrl(name: string): string | null {
  const n = name.toLowerCase();
  for (const [keyword, domain] of BRAND_DOMAINS) {
    if (n.includes(keyword)) {
      return "https://" + FAVICON_HOST + "/s2/favicons?domain=" + domain + "&sz=128";
    }
  }
  return null;
}

// Produk Adobe semuanya berbagi favicon adobe.com yang sama, jadi tampilannya
// tidak bisa dibedakan. Untuk produk Adobe dipakai kotak singkatan dua huruf
// dengan warna khas masing-masing aplikasi, mirip ikon aslinya.
const ADOBE_TILES: [keyword: string, abbr: string, className: string][] = [
  ["after effects", "Ae", "bg-[#00005b] text-[#9999ff]"],
  ["premiere pro", "Pr", "bg-[#00005b] text-[#ea77ff]"],
  ["premiere rush", "Ru", "bg-[#00005b] text-[#ea77ff]"],
  ["photoshop", "Ps", "bg-[#001e36] text-[#31a8ff]"],
  ["illustrator", "Ai", "bg-[#330000] text-[#ff9a00]"],
  ["lightroom", "Lr", "bg-[#001e36] text-[#31a8ff]"],
  ["audition", "Au", "bg-[#00231c] text-[#00e4bb]"],
  ["indesign", "Id", "bg-[#49021f] text-[#ff3366]"],
  ["incopy", "Ic", "bg-[#49021f] text-[#ff3366]"],
  ["acrobat", "Ac", "bg-[#3b0000] text-[#ff5c5c]"],
  ["firefly", "Ff", "bg-gradient-to-br from-[#d92b7f] via-[#f26522] to-[#fbb040] text-white"],
  ["creative cloud", "Cc", "bg-[#001e36] text-[#31a8ff]"],
  ["photography", "Ph", "bg-[#001e36] text-[#31a8ff]"],
  ["substance", "Sb", "bg-[#1b3a2a] text-[#7ee787]"],
  ["dreamweaver", "Dw", "bg-[#00231c] text-[#00e4bb]"],
  ["animate", "An", "bg-[#00005b] text-[#9999ff]"],
  ["character animator", "Ch", "bg-[#00005b] text-[#ea77ff]"],
  ["media encoder", "Me", "bg-[#00005b] text-[#9999ff]"],
  ["bridge", "Br", "bg-[#3b1d00] text-[#ffb340]"],
  ["fresco", "Fr", "bg-[#001e36] text-[#31a8ff]"],
  ["express", "Ex", "bg-[#3b0000] text-[#ff5c5c]"],
  ["xd", "Xd", "bg-[#470137] text-[#ff61f6]"],
];

export function adobeTile(
  name: string,
): { abbr: string; className: string } | null {
  const n = name.trim().toLowerCase();
  if (!n.startsWith("adobe")) return null;
  for (const [keyword, abbr, className] of ADOBE_TILES) {
    if (n.includes(keyword)) return { abbr, className };
  }
  // Adobe lain yang belum terdaftar: singkatan dari kata setelah "Adobe"
  const rest = name.trim().slice("adobe".length).trim();
  const words = rest.split(/\s+/).filter(Boolean);
  const abbr =
    words.length >= 2
      ? words[0].charAt(0).toUpperCase() + words[1].charAt(0).toLowerCase()
      : words.length === 1
        ? words[0].charAt(0).toUpperCase() + (words[0].charAt(1) || "").toLowerCase()
        : "Ad";
  return { abbr, className: "bg-[#fa0f00] text-white" };
}
