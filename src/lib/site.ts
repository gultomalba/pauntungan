// Alamat resmi situs untuk canonical, Open Graph, sitemap, dan robots.
// Bisa diganti lewat env NEXT_PUBLIC_SITE_URL tanpa mengubah kode.
const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.pauntungan.my.id";

export const SITE_URL = rawSiteUrl.replace(/\/+$/, "");

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
