"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { formatRupiah } from "@/lib/products";
import { getProductDescription } from "@/lib/productDescriptions";
import { getProductBenefits } from "@/lib/productBenefits";
import { company, waLink } from "@/lib/company";
import {
  Check,
  ChevronDown,
  KeyRound,
  MessageCircle,
  ShieldCheck,
  Users,
} from "lucide-react";
import ProductLogo from "@/components/ProductLogo";
import {
  pickRelatedProducts,
  type RelatedPoolItem,
  type RelatedProduct,
} from "@/lib/relatedProducts";

const DELIVERY_LABELS: Record<string, string> = {
  shared_account: "Akun bersama",
  invite: "Invite ke emailmu",
  activation_link: "Link aktivasi",
  manual: "Dibantu admin",
};

type Detail = {
  id: string;
  name: string;
  description: string | null;
  price_per_seat: number;
  period: "bulan" | "tahun";
  logo_url: string | null;
  delivery_type: string | null;
};
export type ProductGroup = { id: string; seats_total: number };

export default function ProductDetail({
  slug,
  initialProduct,
  initialGroup,
  initialRelated,
}: {
  slug: string;
  // Data awal dari server supaya isi halaman ada di HTML pertama.
  // undefined berarti server tidak punya data, client mengambil sendiri.
  initialProduct?: Detail | null;
  initialGroup?: ProductGroup | null;
  initialRelated?: RelatedProduct[];
}) {
  const router = useRouter();
  const [product, setProduct] = useState<Detail | null>(
    initialProduct ?? null,
  );
  const [group, setGroup] = useState<ProductGroup | null>(
    initialGroup ?? null,
  );
  const [state, setState] = useState<"loading" | "notfound" | "ready">(
    initialProduct === undefined
      ? "loading"
      : initialProduct
        ? "ready"
        : "notfound",
  );
  const [payMode, setPayMode] = useState<"dp" | "full">("dp");
  const [terms, setTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [related, setRelated] = useState<RelatedProduct[]>(
    initialRelated ?? [],
  );

  useEffect(() => {
    // Data server sudah lengkap, tidak perlu mengambil ulang di browser.
    if (
      initialProduct !== undefined &&
      initialGroup !== undefined &&
      initialRelated !== undefined
    )
      return;
    // Produk dari server ada, tapi grup atau produk serupa gagal diambil
    // server. Ambil dua bagian itu saja di browser supaya tombol pesan
    // tidak mati, tanpa mengubah isi yang sudah tampil.
    if (initialProduct) {
      const supabase = createClient();
      (async () => {
        if (initialGroup === undefined) {
          const { data: g } = await supabase
            .from("groups")
            .select("id, seats_total")
            .eq("product_id", initialProduct.id)
            .eq("status", "open")
            .order("created_at")
            .limit(1)
            .maybeSingle();
          setGroup(g as ProductGroup | null);
        }
        if (initialRelated === undefined) {
          const { data: pool } = await supabase
            .from("products")
            .select(
              "id, slug, name, description, price_per_seat, period, logo_url, is_popular, delivery_type",
            )
            .eq("is_active", true)
            .neq("slug", slug)
            .order("is_popular", { ascending: false })
            .limit(200);
          if (pool) {
            setRelated(
              pickRelatedProducts(
                {
                  slug,
                  name: initialProduct.name,
                  description: initialProduct.description,
                  delivery_type: initialProduct.delivery_type,
                },
                pool as RelatedPoolItem[],
              ),
            );
          }
        }
      })();
      return;
    }
    if (initialProduct === null) return;
    const supabase = createClient();
    (async () => {
      const { data: p } = await supabase
        .from("products")
        .select(
          "id, name, description, price_per_seat, period, logo_url, delivery_type",
        )
        .eq("slug", slug)
        .eq("is_active", true)
        .maybeSingle();
      if (!p) {
        setState("notfound");
        return;
      }
      // Grup terbuka dan pool produk serupa tidak saling bergantung,
      // jadi keduanya diminta bersamaan, bukan antre satu-satu.
      const poolPromise = supabase
        .from("products")
        .select(
          "id, slug, name, description, price_per_seat, period, logo_url, is_popular, delivery_type",
        )
        .eq("is_active", true)
        .neq("slug", slug)
        .order("is_popular", { ascending: false })
        .limit(200);
      const { data: g } = await supabase
        .from("groups")
        .select("id, seats_total")
        .eq("product_id", p.id)
        .eq("status", "open")
        .order("created_at")
        .limit(1)
        .maybeSingle();
      setProduct(p as Detail);
      setGroup(g as ProductGroup | null);
      setState("ready");

      const { data: pool } = await poolPromise;
      if (pool) {
        setRelated(
          pickRelatedProducts(
            { slug, name: p.name, description: p.description, delivery_type: p.delivery_type },
            pool as RelatedPoolItem[],
          ),
        );
      }
    })();
  }, [slug, initialProduct, initialGroup, initialRelated]);

  async function handleOrder() {
    if (!group) return;
    setBusy(true);
    setMessage(null);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setBusy(false);
      router.push("/masuk");
      return;
    }
    const { data: orderId, error } = await supabase.rpc("create_order", {
      p_group_id: group.id,
      p_pay_mode: payMode,
      p_terms: terms,
    });
    if (error) {
      setMessage(error.message);
      setBusy(false);
      return;
    }
    router.push(`/pesanan/${orderId}/bayar`);
  }

  if (state === "loading") return <p className="border border-[#d8d0bd] bg-[#fffdf6] p-5 text-[#43534a]" role="status">Memuat layanan...</p>;
  if (state === "notfound" || !product) {
    return (
      <div className="border border-[#d8d0bd] bg-[#fffdf6] p-6 text-center">
        <p className="font-semibold text-[#14231b]">Layanan tidak ditemukan.</p>
        <Link
          href="/#katalog"
          className="mt-3 inline-flex min-h-11 items-center font-bold text-[#024524] underline decoration-[#83cd11] decoration-2 underline-offset-4"
        >
          Kembali ke daftar layanan
        </Link>
      </div>
    );
  }

  const price = product.price_per_seat;
  const dp = Math.ceil((price * 20) / 100);
  const per = product.period === "tahun" ? "tahun" : "bulan";
  const optionClass = (active: boolean) =>
    `block min-h-11 cursor-pointer border p-4 text-sm leading-6 transition ${active ? "border-[#024524] bg-[#eef5e4] shadow-[4px_4px_0_#d9e8c7]" : "border-[#c9c0aa] bg-white hover:border-[#024524]"}`;

  const accessAnswer =
    product.delivery_type === "invite"
      ? `Setelah pembayaranmu terverifikasi admin, undangan ${product.name} dikirim ke email yang kamu daftarkan. Terima undangannya, lalu aksesmu aktif di akunmu sendiri. Kamu juga bisa melihat statusnya dari halaman pesanan setelah masuk akun pa(un)tungan.`
      : product.delivery_type === "activation_link"
        ? `Setelah pembayaranmu terverifikasi admin, link aktivasi ${product.name} kami kirim langsung di situs ini dan bisa kamu buka dari halaman pesanan setelah masuk akun. Klik linknya untuk mengaktifkan aksesmu.`
        : product.delivery_type === "manual"
          ? `Setelah pembayaranmu terverifikasi admin, akses ${product.name} kami siapkan dan kirim langsung di situs ini. Kamu bisa membukanya dari halaman pesanan setelah masuk akun. Kalau ada langkah tambahan, admin akan memandumu lewat WhatsApp.`
          : `Setelah pembayaranmu terverifikasi admin, kredensial akun bersama ${product.name} kami kirim langsung di situs ini. Kamu bisa membukanya dari halaman pesanan setelah masuk akun pa(un)tungan. Kredensial tidak kami kirim lewat WhatsApp.`;
  const passwordAnswer =
    product.delivery_type === "invite"
      ? `Karena akses ${product.name} masuk ke akunmu sendiri lewat undangan, kata sandi akunmu tetap kamu yang pegang. Jangan bagikan kata sandimu ke siapa pun, termasuk admin. Admin tidak pernah memintanya.`
      : `Tidak boleh. Akun ${product.name} ini dipakai bersama anggota grup lain, jadi mengganti kata sandi akan mengeluarkan anggota lain dan aksesmu bisa dicabut. Kalau kamu butuh akun pribadi yang kata sandinya bebas kamu atur, hubungi admin lewat WhatsApp untuk dibantu carikan pilihan lain.`;
  const faqs: { q: string; a: string }[] = [
    {
      q: `Bagaimana cara mendapatkan akses ${product.name} setelah membayar?`,
      a: accessAnswer,
    },
    {
      q: `Apakah saya bisa mengganti kata sandi akun ${product.name} setelah bergabung?`,
      a: passwordAnswer,
    },
    {
      q: `Ke mana saya harus melapor jika akses ${product.name} mengalami kendala login?`,
      a: `Hubungi admin lewat WhatsApp ${company.whatsappDisplay} dan sebutkan nama layanan serta nomor pesananmu. Jangan mengubah pengaturan akun sendiri. Admin akan memeriksa dan, kalau akunnya bermasalah, menyiapkan penggantinya untukmu.`,
    },
    {
      q: `Metode pembayaran apa saja yang bisa dipakai untuk memesan slot ${product.name}?`,
      a: `Pembayaran lewat QRIS, bisa dipindai dari aplikasi bank atau dompet digital apa pun. Kamu bisa bayar DP 20% dulu lalu melunasi sisanya saat akun siap, atau langsung bayar lunas. Nominalnya memuat kode unik 1-99 supaya pembayaranmu mudah kami cocokkan, dan batas pembayaran pertama 6 jam sejak pesanan dibuat.`,
    },
    {
      q: `Kapan masa berlaku ${product.name} mulai dihitung, dan bagaimana jika akun tidak bisa disediakan?`,
      a: `Masa berlaku dihitung sejak akses dikirim ke kamu, bukan sejak kamu membayar. Kalau kami gagal menyediakan akun, pembayaran atau DP kamu dikembalikan penuh.`,
    },
    {
      q: `Bagaimana cara memperpanjang langganan ${product.name} setelah masa berlakunya habis?`,
      a: `Perpanjangan dilakukan lewat pesanan baru untuk ${product.name} sebelum masa berlakumu habis, supaya kursimu di grup berikutnya aman. Akses lama tidak diperpanjang otomatis, jadi jangan menunggu sampai benar-benar habis.`,
    },
  ];

  const benefits = getProductBenefits(slug, product.name);
  const deliveryLabel = product.delivery_type
    ? DELIVERY_LABELS[product.delivery_type]
    : null;

  return (
    <div>
      <section className="flex flex-col gap-5 border border-[#d8d0bd] bg-[#fffdf6] p-5 shadow-[6px_6px_0_#e7dfca] lg:flex-row lg:items-center">
        <div className="flex min-w-0 flex-1 flex-col gap-5 sm:flex-row sm:items-center">
        <div className="w-40 shrink-0">
          <ProductLogo
            name={product.name}
            logoUrl={product.logo_url}
            size="md"
          />
        </div>
        <div>
          <Link
            href="/#katalog"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-[#43534a] underline decoration-[#83cd11] decoration-2 underline-offset-4 hover:text-[#024524]"
          >
            &larr; Semua layanan
          </Link>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#14231b]">
            {product.name}
          </h1>
          <p className="mt-2 text-3xl font-extrabold tabular-nums text-[#024524]">
            {formatRupiah(price)}
            <span className="text-base font-semibold text-[#526258]">
              {" "}
              /{per} per orang
            </span>
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {group && (
              <span className="inline-flex min-h-8 items-center gap-1.5 border border-[#c9c0aa] bg-[#f7f3e8] px-3 py-1 text-sm font-bold text-[#43534a]">
                <Users className="h-4 w-4" aria-hidden />
                Untuk {group.seats_total} user
              </span>
            )}
            {product.delivery_type &&
              DELIVERY_LABELS[product.delivery_type] && (
                <span className="inline-flex min-h-8 items-center gap-1.5 bg-[#83cd11] px-3 py-1 text-sm font-extrabold text-[#14231b]">
                  <KeyRound className="h-4 w-4" aria-hidden />
                  {DELIVERY_LABELS[product.delivery_type]}
                </span>
              )}
          </div>

          <p className="mt-4 max-w-2xl text-sm leading-6 text-[#43534a]">
            {product.description ?? getProductDescription(slug, product.name)}
          </p>
        </div>
        </div>
        <aside className="w-full shrink-0 border border-dashed border-[#9fb09a] bg-[#eef5e4] p-4 lg:w-72">
          <ul className="space-y-3 text-sm font-semibold leading-6 text-[#24352b]">
            <li className="flex items-start gap-2.5">
              <ShieldCheck
                className="mt-0.5 h-5 w-5 shrink-0 text-[#024524]"
                aria-hidden
              />
              <span>Refund penuh jika akun gagal disediakan</span>
            </li>
            <li className="flex items-start gap-2.5">
              <KeyRound
                className="mt-0.5 h-5 w-5 shrink-0 text-[#024524]"
                aria-hidden
              />
              <span>
                Akses dikirim di situs setelah pembayaran terverifikasi
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <MessageCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-[#024524]"
                aria-hidden
              />
              <span>Bantuan admin via WhatsApp</span>
            </li>
          </ul>
        </aside>
      </section>

      <div className="mt-8 grid gap-8 md:grid-cols-2">
        <section className="border border-[#d8d0bd] bg-[#fffdf6] p-5">
          <h2 className="border-b border-dashed border-[#cbd5c0] pb-3 text-lg font-extrabold text-[#14231b]">
            Informasi Produk
          </h2>

          <h3 className="mt-5 font-extrabold text-[#024524]">Penting</h3>
          <p className="mt-2 text-sm leading-7 text-[#43534a]">
            Paket patungan {product.name} di pa(un)tungan membagi biaya
            langganan bersama pengguna lain dalam satu grup, jadi kamu cukup
            membayar bagianmu saja. Pesan kursimu, lalu bayar dengan aman lewat
            QRIS sesuai nominal yang tertera. Setelah pembayaranmu terverifikasi
            admin, aksesmu kami siapkan dan kirim langsung di situs ini
            {deliveryLabel ? ` (${deliveryLabel.toLowerCase()})` : ""}. Kamu
            bisa membukanya dari halaman pesananmu setelah masuk akun. Masa
            berlaku akses dihitung sejak akses dikirim. Kalau ada kendala selama
            masa langganan, hubungi admin lewat{" "}
            <a
              href={waLink(
                `Halo admin pa(un)tungan, saya mau bertanya soal ${product.name}.`,
              )}
              target="_blank"
              rel="noreferrer"
              className="font-bold text-[#024524] underline decoration-[#83cd11] decoration-2 underline-offset-4"
            >
              WhatsApp
            </a>{" "}
            dan kami bantu sampai beres.
          </p>

          <h3 className="mt-6 font-extrabold text-[#024524]">Benefit</h3>
          <ul className="mt-2 space-y-2">
            {benefits.map((benefit) => (
              <li
                key={benefit}
                className="flex items-start gap-2 border-b border-dashed border-[#e0d8c4] pb-2 text-sm leading-6 text-[#43534a] last:border-b-0"
              >
                <Check
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#024524]"
                  aria-hidden
                />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="border border-[#024524] bg-[#fffdf6] p-5 shadow-[6px_6px_0_#d9e8c7]">
          <fieldset className="space-y-2">
            <legend className="text-base font-extrabold text-[#14231b]">
              Pilih cara bayar
            </legend>
            <label className={optionClass(payMode === "dp")}>
              <input
                type="radio"
                name="pay"
                checked={payMode === "dp"}
                onChange={() => setPayMode("dp")}
                className="mr-2 h-5 w-5 accent-[#024524]"
              />
              <b>Bayar DP 20% dulu</b>: {formatRupiah(dp)} sekarang, sisa{" "}
              {formatRupiah(price - dp)} dibayar saat akun siap.
            </label>
            <label className={optionClass(payMode === "full")}>
              <input
                type="radio"
                name="pay"
                checked={payMode === "full"}
                onChange={() => setPayMode("full")}
                className="mr-2 h-5 w-5 accent-[#024524]"
              />
              <b>Bayar lunas</b>: {formatRupiah(price)} sekarang.
            </label>
          </fieldset>

          <div className="mt-4 border border-dashed border-[#c9c0aa] bg-[#f7f3e8] px-4 py-3 text-xs leading-5 text-[#43534a]">
            <p className="font-semibold">Ketentuan pembayaran</p>
            <ul className="mt-1 list-disc space-y-1 pl-4">
              {payMode === "dp" ? (
                <>
                  <li>
                    DP 20% dibayar sekarang, sisa 80% dibayar saat akun siap.
                  </li>
                  <li>
                    Jika kami gagal menyediakan akun, DP kamu dikembalikan
                    penuh.
                  </li>
                  <li>
                    DP tidak dikembalikan jika kamu membatalkan atau tidak
                    melunasi setelah DP terverifikasi.
                  </li>
                </>
              ) : (
                <>
                  <li>
                    Jika kami gagal menyediakan akun, pembayaranmu dikembalikan
                    penuh.
                  </li>
                  <li>
                    Pembayaran yang sudah terverifikasi tidak bisa dibatalkan
                    sendiri. Hubungi kami lewat WhatsApp.
                  </li>
                </>
              )}
              <li>
                Nominal pembayaran memuat kode unik 1-99 agar pembayaranmu bisa
                kami cocokkan.
              </li>
            </ul>
          </div>

          <div className="mt-4 flex items-start gap-3 text-sm leading-6 text-[#43534a]">
            <input
              id="setuju-ketentuan"
              type="checkbox"
              checked={terms}
              onChange={(e) => setTerms(e.target.checked)}
              className="mt-0.5 h-5 w-5 shrink-0 accent-[#024524]"
            />
            <label htmlFor="setuju-ketentuan">
              Saya sudah membaca dan menyetujui{" "}
              <Link
                href="/syarat-ketentuan"
                target="_blank"
                className="font-bold text-[#024524] underline decoration-[#83cd11] decoration-2 underline-offset-4"
              >
                Syarat &amp; Ketentuan
              </Link>{" "}
              dan{" "}
              <Link
                href="/privasi"
                target="_blank"
                className="font-bold text-[#024524] underline decoration-[#83cd11] decoration-2 underline-offset-4"
              >
                Kebijakan Privasi
              </Link>
              , termasuk ketentuan pembayaran di atas.
            </label>
          </div>

          <button
            onClick={handleOrder}
            disabled={busy || !group || !terms}
            className="mt-5 min-h-12 w-full rounded-md bg-[#024524] px-5 py-3 font-extrabold text-white transition hover:bg-[#01351c] active:translate-y-px disabled:cursor-not-allowed disabled:bg-[#ddd6c3] disabled:text-[#43534a] disabled:hover:bg-[#ddd6c3]"
          >
            {busy
              ? "Memproses..."
              : payMode === "dp"
                ? "Pesan dan bayar DP"
                : "Pesan dan bayar lunas"}
          </button>

          {message && (
            <p className="mt-3 border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-800" role="alert">
              {message}
            </p>
          )}
        </section>
      </div>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-extrabold tracking-tight text-[#14231b]">
            Produk Serupa
          </h2>
          <p className="mt-1 text-sm text-[#526258]">
            Layanan lain dengan pola patungan yang mirip.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/patungan/${item.slug}`}
                className="group border border-[#d8d0bd] bg-[#fffdf6] p-3 transition hover:-translate-y-0.5 hover:border-[#024524] hover:shadow-[5px_5px_0_#d9e8c7] active:translate-y-0"
              >
                <div className="relative">
                  <ProductLogo name={item.name} logoUrl={item.logo_url} />
                  {item.is_popular && (
                    <span className="absolute left-2 top-2 z-10 bg-[#83cd11] px-2 py-1 text-[11px] font-extrabold text-[#14231b]">
                      Populer
                    </span>
                  )}
                </div>
                <p className="mt-4 line-clamp-2 min-h-10 text-sm font-bold leading-5 text-[#14231b] group-hover:text-[#024524]">
                  {item.name}
                </p>
                <p className="mt-2 border-t border-dashed border-[#cbd5c0] pt-3 text-sm font-extrabold tabular-nums text-[#024524]">
                  {formatRupiah(item.price_per_seat)}
                  <span className="mt-0.5 block text-xs font-semibold text-[#526258]">
                    per orang / {item.period === "tahun" ? "tahun" : "bulan"}
                  </span>
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mt-12">
        <h2 className="text-2xl font-extrabold tracking-tight text-[#14231b]">
          Pertanyaan yang Sering Diajukan
        </h2>
        <div className="mt-5 divide-y divide-[#e0d8c4] border border-[#d8d0bd] bg-[#fffdf6]">
          {faqs.map((faq) => (
            <details key={faq.q} className="group">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-bold leading-6 text-[#14231b] [&::-webkit-details-marker]:hidden">
                {faq.q}
                <ChevronDown
                  className="h-5 w-5 shrink-0 text-[#024524] transition group-open:rotate-180"
                  aria-hidden
                />
              </summary>
              <p className="px-5 pb-5 text-sm leading-7 text-[#43534a]">
                {faq.a}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
