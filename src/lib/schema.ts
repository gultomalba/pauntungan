import type { Category } from "@/lib/categories";
import { company } from "@/lib/company";
import { absoluteUrl } from "@/lib/site";

// Data terstruktur hanya berisi fakta yang tampil di halaman.
// Tidak ada rating, ulasan, atau jumlah pengguna karangan.

export function organizationSchema() {
  return {
    "@type": "Organization",
    "@id": absoluteUrl("/#organisasi"),
    name: company.legalName,
    alternateName: company.brand,
    url: absoluteUrl("/"),
    logo: absoluteUrl("/icon.png"),
    email: company.email,
    telephone: `+${company.whatsapp}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: company.address,
      addressCountry: "ID",
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      telephone: `+${company.whatsapp}`,
      email: company.email,
      availableLanguage: "id",
    },
  };
}

export function websiteSchema() {
  return {
    "@type": "WebSite",
    "@id": absoluteUrl("/#situs"),
    name: company.brand,
    url: absoluteUrl("/"),
    inLanguage: "id-ID",
    publisher: { "@id": absoluteUrl("/#organisasi") },
  };
}

export function siteGraphSchema() {
  return {
    "@context": "https://schema.org",
    "@graph": [organizationSchema(), websiteSchema()],
  };
}

export function breadcrumbSchema(
  items: { name: string; path: string }[],
) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function faqSchema(faqs: { q: string; a: string }[]) {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };
}

type SchemaProduct = {
  slug: string;
  name: string;
  price_per_seat: number;
  logo_url: string | null;
};

export function productSchema(
  product: SchemaProduct,
  description: string,
  category: Category | null,
  // true: ada grup terbuka. false: belum ada grup, kursi dipesan dulu
  // lewat DP dan akun disiapkan. undefined: tidak diketahui, jangan klaim.
  hasOpenGroup: boolean | undefined,
) {
  const url = absoluteUrl(`/patungan/${product.slug}`);
  return {
    "@type": "Product",
    "@id": `${url}#produk`,
    name: `Patungan ${product.name}`,
    description,
    sku: product.slug,
    ...(product.logo_url ? { image: product.logo_url } : {}),
    ...(category ? { category: category.name } : {}),
    offers: {
      "@type": "Offer",
      url,
      price: product.price_per_seat,
      priceCurrency: "IDR",
      ...(hasOpenGroup === undefined
        ? {}
        : {
            availability: hasOpenGroup
              ? "https://schema.org/InStock"
              : "https://schema.org/PreOrder",
          }),
      seller: { "@id": absoluteUrl("/#organisasi") },
    },
  };
}

export function productGraphSchema(
  product: SchemaProduct,
  description: string,
  category: Category | null,
  hasOpenGroup: boolean | undefined,
  faqs: { q: string; a: string }[],
) {
  const breadcrumbItems = category
    ? [
        { name: "Beranda", path: "/" },
        { name: category.name, path: `/kategori/${category.slug}` },
        { name: product.name, path: `/patungan/${product.slug}` },
      ]
    : [
        { name: "Beranda", path: "/" },
        { name: "Katalog", path: "/#katalog" },
        { name: product.name, path: `/patungan/${product.slug}` },
      ];

  return {
    "@context": "https://schema.org",
    "@graph": [
      productSchema(product, description, category, hasOpenGroup),
      faqSchema(faqs),
      breadcrumbSchema(breadcrumbItems),
    ],
  };
}

export function categoryGraphSchema(
  category: Category,
  products: SchemaProduct[],
) {
  const url = absoluteUrl(`/kategori/${category.slug}`);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#koleksi`,
        name: category.title,
        description: category.metaDescription,
        url,
        inLanguage: "id-ID",
        isPartOf: { "@id": absoluteUrl("/#situs") },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: products.length,
          itemListElement: products.map((product, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: product.name,
            url: absoluteUrl(`/patungan/${product.slug}`),
          })),
        },
      },
      faqSchema(category.faqs),
      breadcrumbSchema([
        { name: "Beranda", path: "/" },
        { name: category.name, path: `/kategori/${category.slug}` },
      ]),
    ],
  };
}
