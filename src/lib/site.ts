// Alamat resmi situs untuk canonical, Open Graph, sitemap, dan robots.
// Ganti lewat env NEXT_PUBLIC_SITE_URL saat domain sendiri sudah aktif,
// misalnya https://pauntungan.id, tanpa mengubah kode.
const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://pauntungan-cdcb.vercel.app";

export const SITE_URL = rawSiteUrl.replace(/\/+$/, "");

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
