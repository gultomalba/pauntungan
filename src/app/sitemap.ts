import type { MetadataRoute } from "next";
import { getAllActiveProducts } from "@/lib/productsServer";
import { absoluteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getAllActiveProducts();

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: absoluteUrl("/"),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: absoluteUrl("/syarat-ketentuan"),
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: absoluteUrl("/privasi"),
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];

  const productPages: MetadataRoute.Sitemap = products.map((product) => ({
    url: absoluteUrl(`/patungan/${product.slug}`),
    lastModified: product.created_at
      ? new Date(product.created_at)
      : undefined,
    changeFrequency: "weekly",
    priority: product.is_popular ? 0.9 : 0.6,
  }));

  return [...staticPages, ...productPages];
}
