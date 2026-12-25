import { getProductDescription } from "@/lib/productDescriptions";

export type RelatedProduct = {
  id: string;
  slug: string;
  name: string;
  price_per_seat: number;
  period: "bulan" | "tahun";
  logo_url: string | null;
  is_popular: boolean;
};

export type RelatedPoolItem = RelatedProduct & {
  description: string | null;
  delivery_type: string | null;
};

// Produk serupa: utamakan kata kunci/kategori yang sama dan jenis
// pengiriman yang sama, sisanya diisi produk populer.
export function pickRelatedProducts(
  product: {
    slug: string;
    name: string;
    description: string | null;
    delivery_type: string | null;
  },
  pool: RelatedPoolItem[],
): RelatedProduct[] {
  const stop = new Set([
    "premium", "pro", "plus", "plan", "paket", "akun", "langganan",
    "untuk", "yang", "dan", "dengan", "versi", "aplikasi", "layanan",
  ]);
  const words = (text: string) =>
    new Set(
      text
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length > 2 && !stop.has(w)),
    );
  const mine = words(
    `${product.name} ${product.description ?? getProductDescription(product.slug, product.name)}`,
  );
  const firstWord = product.name.toLowerCase().split(/\s+/)[0];
  return pool
    .map((item, index) => {
      const theirs = words(
        `${item.name} ${item.description ?? getProductDescription(item.slug, item.name)}`,
      );
      let score = 0;
      for (const w of theirs) if (mine.has(w)) score += 2;
      if (item.name.toLowerCase().split(/\s+/)[0] === firstWord) score += 5;
      if (product.delivery_type && item.delivery_type === product.delivery_type)
        score += 1;
      if (item.is_popular) score += 1;
      return { item, score, index };
    })
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, 8)
    .map(({ item }) => ({
      id: item.id,
      slug: item.slug,
      name: item.name,
      price_per_seat: item.price_per_seat,
      period: item.period,
      logo_url: item.logo_url,
      is_popular: item.is_popular,
    }));
}
