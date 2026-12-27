import { cacheLife } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { sortCatalogProducts, type Product } from "@/lib/products";
import {
  pickRelatedProducts,
  type RelatedPoolItem,
  type RelatedProduct,
} from "@/lib/relatedProducts";
import { categoryForProduct, getCategory } from "@/lib/categories";

// Pengambilan data katalog di server untuk SEO: nama, harga, dan isi
// halaman produk harus sudah ada di HTML awal tanpa JavaScript.
// Hanya memakai anon key publik yang sama dengan browser, lewat env
// yang sudah ada. Bila env kosong (misalnya build lokal), fungsi di
// sini mengembalikan undefined dan komponen client mengambil data
// sendiri seperti sebelumnya, jadi build tidak gagal.

export type ServerProduct = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  price_per_seat: number;
  period: "bulan" | "tahun";
  badge: string | null;
  logo_url: string | null;
  is_popular: boolean;
  delivery_type: string | null;
};

export type OpenGroup = { id: string; seats_total: number };

function supabaseServer() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

const PRODUCT_COLUMNS =
  "id, slug, name, description, price_per_seat, period, badge, logo_url, is_popular, delivery_type";

type ProductResult = { ok: boolean; product: ServerProduct | null };

async function fetchProductBySlug(slug: string): Promise<ProductResult> {
  "use cache";
  cacheLife("minutes");
  const supabase = supabaseServer();
  if (!supabase) return { ok: false, product: null };
  try {
    const { data, error } = await supabase
      .from("products")
      .select(PRODUCT_COLUMNS)
      .eq("slug", slug)
      .eq("is_active", true)
      .abortSignal(AbortSignal.timeout(8000))
      .maybeSingle();
    if (error) return { ok: false, product: null };
    return { ok: true, product: (data as ServerProduct | null) ?? null };
  } catch {
    return { ok: false, product: null };
  }
}

// undefined = data server tidak tersedia, biar client yang mengambil.
// null = produk memang tidak ditemukan atau tidak aktif.
export async function getProductBySlug(
  slug: string,
): Promise<ServerProduct | null | undefined> {
  if (!supabaseServer()) return undefined;
  const result = await fetchProductBySlug(slug);
  return result.ok ? result.product : undefined;
}

type GroupResult = { ok: boolean; group: OpenGroup | null };

async function fetchOpenGroup(productId: string): Promise<GroupResult> {
  "use cache";
  cacheLife("minutes");
  const supabase = supabaseServer();
  if (!supabase) return { ok: false, group: null };
  try {
    const { data, error } = await supabase
      .from("groups")
      .select("id, seats_total")
      .eq("product_id", productId)
      .eq("status", "open")
      .order("created_at")
      .limit(1)
      .abortSignal(AbortSignal.timeout(8000))
      .maybeSingle();
    if (error) return { ok: false, group: null };
    return { ok: true, group: (data as OpenGroup | null) ?? null };
  } catch {
    return { ok: false, group: null };
  }
}

export async function getOpenGroup(
  productId: string,
): Promise<OpenGroup | null | undefined> {
  if (!supabaseServer()) return undefined;
  const result = await fetchOpenGroup(productId);
  return result.ok ? result.group : undefined;
}

type RelatedResult = { ok: boolean; related: RelatedProduct[] };

async function fetchRelatedProducts(
  product: ServerProduct,
): Promise<RelatedResult> {
  "use cache";
  cacheLife("minutes");
  const supabase = supabaseServer();
  if (!supabase) return { ok: false, related: [] };
  try {
    const { data, error } = await supabase
      .from("products")
      .select(
        "id, slug, name, description, price_per_seat, period, logo_url, is_popular, delivery_type",
      )
      .eq("is_active", true)
      .neq("slug", product.slug)
      .order("is_popular", { ascending: false })
      .limit(200)
      .abortSignal(AbortSignal.timeout(8000));
    if (error || !data) return { ok: false, related: [] };
    return {
      ok: true,
      related: pickRelatedProducts(product, data as RelatedPoolItem[]),
    };
  } catch {
    return { ok: false, related: [] };
  }
}

export async function getRelatedProducts(
  product: ServerProduct,
): Promise<RelatedProduct[] | undefined> {
  if (!supabaseServer()) return undefined;
  const result = await fetchRelatedProducts(product);
  return result.ok ? result.related : undefined;
}

export type CatalogPage = { items: Product[]; total: number };

type CatalogResult = { ok: boolean; page: CatalogPage };

async function fetchCatalogPage(search: string): Promise<CatalogResult> {
  "use cache";
  cacheLife("minutes");
  const supabase = supabaseServer();
  if (!supabase) return { ok: false, page: { items: [], total: 0 } };
  try {
    // Urutan katalog ditentukan di kode (Populer, berlogo, lalu termurah),
    // jadi semua produk aktif diambil dulu baru halaman pertama dipotong.
    const all: Product[] = [];
    for (let from = 0; ; from += 1000) {
      let query = supabase
        .from("products")
        .select(
          "id, slug, name, price_per_seat, period, badge, logo_url, is_popular",
        )
        .eq("is_active", true)
        .order("name")
        .range(from, from + 999);
      if (search)
        query = query.ilike("name", `%${search.replace(/[%_\\]/g, " ")}%`);
      const { data, error } = await query.abortSignal(
        AbortSignal.timeout(8000),
      );
      if (error) return { ok: false, page: { items: [], total: 0 } };
      all.push(...((data ?? []) as Product[]));
      if (!data || data.length < 1000) break;
    }
    const sorted = sortCatalogProducts(all);
    return {
      ok: true,
      page: { items: sorted.slice(0, 24), total: sorted.length },
    };
  } catch {
    return { ok: false, page: { items: [], total: 0 } };
  }
}

export async function getCatalogPage(
  search: string,
): Promise<CatalogPage | undefined> {
  if (!supabaseServer()) return undefined;
  const result = await fetchCatalogPage(search.trim());
  return result.ok ? result.page : undefined;
}

export type SitemapProduct = {
  slug: string;
  is_popular: boolean;
  created_at: string | null;
};

async function fetchAllActiveProducts(): Promise<SitemapProduct[]> {
  "use cache";
  cacheLife("hours");
  const supabase = supabaseServer();
  if (!supabase) return [];
  const products: SitemapProduct[] = [];
  const pageSize = 1000;
  try {
    for (let from = 0; ; from += pageSize) {
      const { data, error } = await supabase
        .from("products")
        .select("slug, is_popular, created_at")
        .eq("is_active", true)
        .order("is_popular", { ascending: false })
        .order("name")
        .range(from, from + pageSize - 1)
        .abortSignal(AbortSignal.timeout(15000));
      if (error || !data) break;
      products.push(...(data as SitemapProduct[]));
      if (data.length < pageSize) break;
    }
  } catch {
    // Sitemap tetap terbit dengan halaman statis bila database
    // sedang tidak terjangkau, bukan gagal total.
  }
  return products;
}

export async function getAllActiveProducts(): Promise<SitemapProduct[]> {
  if (!supabaseServer()) return [];
  return fetchAllActiveProducts();
}

export type CategoryProduct = {
  id: string;
  slug: string;
  name: string;
  price_per_seat: number;
  period: "bulan" | "tahun";
  badge: string | null;
  logo_url: string | null;
  is_popular: boolean;
};

type CategoryResult = {
  ok: boolean;
  items: CategoryProduct[];
  total: number;
};

async function fetchCategoryProducts(
  categorySlug: string,
): Promise<CategoryResult> {
  "use cache";
  cacheLife("minutes");
  const supabase = supabaseServer();
  if (!supabase) return { ok: false, items: [], total: 0 };
  const category = getCategory(categorySlug);
  if (!category) return { ok: false, items: [], total: 0 };
  const all: CategoryProduct[] = [];
  const pageSize = 1000;
  try {
    for (let from = 0; ; from += pageSize) {
      const { data, error } = await supabase
        .from("products")
        .select(
          "id, slug, name, price_per_seat, period, badge, logo_url, is_popular",
        )
        .eq("is_active", true)
        .order("is_popular", { ascending: false })
        .order("name")
        .range(from, from + pageSize - 1)
        .abortSignal(AbortSignal.timeout(15000));
      if (error || !data) return { ok: false, items: [], total: 0 };
      all.push(...(data as CategoryProduct[]));
      if (data.length < pageSize) break;
    }
  } catch {
    return { ok: false, items: [], total: 0 };
  }
  const heroRank = new Map(
    category.heroSlugs.map((slug, index) => [slug, index]),
  );
  const items = all
    .filter((product) => categoryForProduct(product.slug)?.slug === categorySlug)
    .sort((a, b) => {
      const heroA = heroRank.get(a.slug) ?? Number.MAX_SAFE_INTEGER;
      const heroB = heroRank.get(b.slug) ?? Number.MAX_SAFE_INTEGER;
      if (heroA !== heroB) return heroA - heroB;
      if (a.is_popular !== b.is_popular) return a.is_popular ? -1 : 1;
      return a.name.localeCompare(b.name, "id");
    });
  return { ok: true, items, total: items.length };
}

// undefined = data server tidak tersedia. Halaman kategori tetap
// tampil dengan pembuka dan FAQ, daftar produknya menyusul dari katalog.
export async function getCategoryProducts(
  categorySlug: string,
): Promise<{ items: CategoryProduct[]; total: number } | undefined> {
  if (!supabaseServer()) return undefined;
  const result = await fetchCategoryProducts(categorySlug);
  return result.ok ? { items: result.items, total: result.total } : undefined;
}
