import { adobeTile, autoLogoUrl } from "@/lib/brandLogos";

export type Product = {
  id: string;
  slug: string;
  name: string;
  price_per_seat: number;
  period: "bulan" | "tahun";
  badge: string | null;
  logo_url: string | null;
  is_popular?: boolean;
};

// Logo yang benar-benar tampil di kartu: logo manual, kotak khas Adobe,
// atau logo otomatis merek. Kotak inisial tidak dihitung berlogo.
export function productHasLogo(p: Product): boolean {
  return Boolean(
    (p.logo_url && p.logo_url.startsWith("https://")) ||
      adobeTile(p.name) ||
      autoLogoUrl(p.name),
  );
}

// Urutan katalog landing page: Populer dulu, lalu yang sudah berlogo,
// terakhir sisanya. Di luar Populer urut dari termurah ke termahal.
export function sortCatalogProducts(items: Product[]): Product[] {
  const tier = (p: Product) => (p.is_popular ? 0 : productHasLogo(p) ? 1 : 2);
  return [...items].sort((a, b) => {
    const byTier = tier(a) - tier(b);
    if (byTier !== 0) return byTier;
    if (tier(a) !== 0 && a.price_per_seat !== b.price_per_seat) {
      return a.price_per_seat - b.price_per_seat;
    }
    return a.name.localeCompare(b.name, "id");
  });
}

export const formatRupiah = (n: number) => "Rp " + n.toLocaleString("id-ID");

const tiles = [
  "bg-emerald-100 text-emerald-700",
  "bg-sky-100 text-sky-700",
  "bg-rose-100 text-rose-700",
  "bg-amber-100 text-amber-700",
  "bg-violet-100 text-violet-700",
  "bg-teal-100 text-teal-700",
];

// warna kotak inisial, stabil untuk nama yang sama
export function tileFor(name: string) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % tiles.length;
  return tiles[h];
}