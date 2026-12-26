import type { Metadata } from "next";
import { IBM_Plex_Mono, Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { SITE_URL } from "@/lib/site";
import JsonLd from "@/components/JsonLd";
import { siteGraphSchema } from "@/lib/schema";

const jakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta-sans",
  subsets: ["latin"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const SITE_TITLE = "pa(un)tungan | Patungan Langganan Premium";
const SITE_DESCRIPTION =
  "Patungan langganan digital per orang. Pilih layanan, bayar bagianmu lewat QRIS. DP 20% dulu, sisa setelah akun siap, refund penuh bila akun gagal disediakan.";

// Kaitan Search Console dan GA4 disiapkan lewat env dan tidak aktif
// selama env-nya kosong. Isi NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION dan
// NEXT_PUBLIC_GA4_ID setelah akunnya dibuat, tanpa mengubah kode.
const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;
const ga4Id = process.env.NEXT_PUBLIC_GA4_ID;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
    siteName: "pa(un)tungan",
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  verification: googleVerification
    ? { google: googleVerification }
    : undefined,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${jakartaSans.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Script id="tema-awal" strategy="beforeInteractive">
          {`try{var t=localStorage.getItem("tema");if(t==="gelap"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`}
        </Script>
        <JsonLd data={siteGraphSchema()} />
        {children}
        {ga4Id ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${ga4Id}');`}
            </Script>
          </>
        ) : null}
      </body>
    </html>
  );
}
