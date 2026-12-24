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
  Flame,
  KeyRound,
  MessageCircle,
  ShieldCheck,
  Users,
} from "lucide-react";
import ProductLogo from "@/components/ProductLogo";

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
type Group = { id: string; seats_total: number };
type Related = {
  id: string;
  slug: string;
  name: string;
  price_per_seat: number;
  period: "bulan" | "tahun";
  logo_url: string | null;
  is_popular: boolean;
};

export default function ProductDetail({ slug }: { slug: string }) {
  const router = useRouter();
  const [product, setProduct] = useState<Detail | null>(null);
  const [group, setGroup] = useState<Group | null>(null);
  const [state, setState] = useState<"loading" | "notfound" | "ready">(
    "loading",
  );
  const [payMode, setPayMode] = useState<"dp" | "full">("dp");
  const [terms, setTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [related, setRelated] = useState<Related[]>([]);

  useEffect(() => {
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
      const { data: g } = await supabase
        .from("groups")
        .select("id, seats_total")
        .eq("product_id", p.id)
        .eq("status", "open")
        .order("created_at")
        .limit(1)
        .maybeSingle();
      setProduct(p as Detail);
      setGroup(g as Group | null);
      setState("ready");

      // Produk serupa: utamakan kata kunci/kategori yang sama dan jenis
      // pengiriman yang sama, sisanya diisi produk populer.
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
          `${p.name} ${p.description ?? getProductDescription(slug, p.name)}`,
        );
        const firstWord = p.name.toLowerCase().split(/\s+/)[0];
        const scored = pool
          .map((item, index) => {
            const theirs = words(
              `${item.name} ${item.description ?? getProductDescription(item.slug, item.name)}`,
            );
            let score = 0;
            for (const w of theirs) if (mine.has(w)) score += 2;
            if (item.name.toLowerCase().split(/\s+/)[0] === firstWord)
              score += 5;
            if (p.delivery_type && item.delivery_type === p.delivery_type)
              score += 1;
            if (item.is_popular) score += 1;
            return { item, score, index };
          })
          .sort((a, b) => b.score - a.score || a.index - b.index);
        setRelated(scored.slice(0, 8).map((s) => s.item as Related));
      }
    })();
  }, [slug]);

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

  if (state === "loading") return <p className="text-slate-500">Memuat...</p>;
  if (state === "notfound" || !product) {
    return (
      <div className="text-center">
        <p className="text-slate-600">Layanan tidak ditemukan.</p>
        <Link
          href="/#katalog"
          className="mt-3 inline-block font-semibold text-emerald-700 hover:underline"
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
    `block cursor-pointer rounded-lg border p-3 text-sm ${active ? "border-emerald-600 bg-emerald-50" : "border-slate-300 bg-white"}`;

  const accessAnswer =
    product.delivery_type === "invite"
      ? `Setelah pembayaranmu terverifikasi admin, undangan ${product.name} dikirim ke email yang kamu daftarkan. Terima undangannya, lalu aksesmu aktif di akunmu sendiri. Kamu juga bisa melihat statusnya dari halaman pesanan setelah masuk akun pa(un)tungan.`
      : product.delivery_type === "activation_link"
        ? `Setelah pembayaranmu terverifikasi admin, link aktivasi ${product.name} kami kirim langsung di situs ini dan bisa kamu buka dari halaman pesanan setelah masuk akun. Klik linknya untuk mengaktifkan aksesmu.`
        : product.delivery_type === "manual"
          ? `Setelah pembayaranmu terverifikasi admin, akses ${product.name} kami siapkan dan kirim langsung di situs ini — kamu bisa membukanya dari halaman pesanan setelah masuk akun. Kalau ada langkah tambahan, admin akan memandumu lewat WhatsApp.`
          : `Setelah pembayaranmu terverifikasi admin, kredensial akun bersama ${product.name} kami kirim langsung di situs ini. Kamu bisa membukanya dari halaman pesanan setelah masuk akun pa(un)tungan — kredensial tidak kami kirim lewat WhatsApp.`;
  const passwordAnswer =
    product.delivery_type === "invite"
      ? `Karena akses ${product.name} masuk ke akunmu sendiri lewat undangan, kata sandi akunmu tetap kamu yang pegang. Jangan bagikan kata sandimu ke siapa pun, termasuk admin — admin tidak pernah memintanya.`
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
      a: `Hubungi admin lewat WhatsApp ${company.whatsappDisplay} dan sebutkan nama layanan serta nomor pesananmu. Jangan mengubah pengaturan akun sendiri — admin akan memeriksa dan, kalau akunnya bermasalah, menyiapkan penggantinya untukmu.`,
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
      <section className="flex flex-col gap-5 rounded-xl border border-slate-200 bg-white p-5 lg:flex-row lg:items-center">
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
            className="text-sm text-slate-500 hover:text-emerald-700"
          >
            &larr; Semua layanan
          </Link>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
            {product.name}
          </h1>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {formatRupiah(price)}
            <span className="text-base font-normal text-slate-500">
              {" "}
              /{per} per orang
            </span>
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {group && (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700">
                <Users className="h-4 w-4" aria-hidden />
                Untuk {group.seats_total} user
              </span>
            )}
            {product.delivery_type &&
              DELIVERY_LABELS[product.delivery_type] && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700">
                  <KeyRound className="h-4 w-4" aria-hidden />
                  {DELIVERY_LABELS[product.delivery_type]}
                </span>
              )}
          </div>

          <p className="mt-4 text-sm text-slate-600">
            {product.description ?? getProductDescription(slug, product.name)}
          </p>
        </div>
        </div>
        <aside className="w-full shrink-0 rounded-xl border border-emerald-100 bg-emerald-50/70 p-4 lg:w-72">
          <ul className="space-y-3 text-sm font-medium text-slate-700">
            <li className="flex items-start gap-2.5">
              <ShieldCheck
                className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                aria-hidden
              />
              <span>Refund penuh jika akun gagal disediakan</span>
            </li>
            <li className="flex items-start gap-2.5">
              <KeyRound
                className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                aria-hidden
              />
              <span>
                Akses dikirim di situs setelah pembayaran terverifikasi
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <MessageCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                aria-hidden
              />
              <span>Bantuan admin via WhatsApp</span>
            </li>
          </ul>
        </aside>
      </section>

      <div className="mt-8 grid gap-8 md:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="text-lg font-extrabold text-slate-900">
            Informasi Produk
          </h2>

          <h3 className="mt-5 font-bold text-slate-900">Penting</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Paket patungan {product.name} di pa(un)tungan membagi biaya
            langganan bersama pengguna lain dalam satu grup, jadi kamu cukup
            membayar bagianmu saja. Pesan kursimu, lalu bayar dengan aman lewat
            QRIS sesuai nominal yang tertera. Setelah pembayaranmu terverifikasi
            admin, aksesmu kami siapkan dan kirim langsung di situs ini
            {deliveryLabel ? ` (${deliveryLabel.toLowerCase()})` : ""} — kamu
            bisa membukanya dari halaman pesananmu setelah masuk akun. Masa
            berlaku akses dihitung sejak akses dikirim. Kalau ada kendala selama
            masa langganan, hubungi admin lewat{" "}
            <a
              href={waLink(
                `Halo admin pa(un)tungan, saya mau bertanya soal ${product.name}.`,
              )}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-emerald-700 hover:underline"
            >
              WhatsApp
            </a>{" "}
            dan kami bantu sampai beres.
          </p>

          <h3 className="mt-6 font-bold text-slate-900">Benefit</h3>
          <ul className="mt-2 space-y-2">
            {benefits.map((benefit) => (
              <li
                key={benefit}
                className="flex items-start gap-2 text-sm text-slate-700"
              >
                <Check
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                  aria-hidden
                />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-4">
          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold text-slate-800">
              Pilih cara bayar
            </legend>
            <label className={optionClass(payMode === "dp")}>
              <input
                type="radio"
                name="pay"
                checked={payMode === "dp"}
                onChange={() => setPayMode("dp")}
                className="mr-2"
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
                className="mr-2"
              />
              <b>Bayar lunas</b>: {formatRupiah(price)} sekarang.
            </label>
          </fieldset>

          <div className="mt-4 rounded-lg bg-slate-100 px-4 py-3 text-xs text-slate-700">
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

          <div className="mt-3 flex items-start gap-2 text-sm text-slate-700">
            <input
              id="setuju-ketentuan"
              type="checkbox"
              checked={terms}
              onChange={(e) => setTerms(e.target.checked)}
              className="mt-1"
            />
            <label htmlFor="setuju-ketentuan">
              Saya sudah membaca dan menyetujui{" "}
              <Link
                href="/syarat-ketentuan"
                target="_blank"
                className="font-semibold text-emerald-700 hover:underline"
              >
                Syarat &amp; Ketentuan
              </Link>{" "}
              dan{" "}
              <Link
                href="/privasi"
                target="_blank"
                className="font-semibold text-emerald-700 hover:underline"
              >
                Kebijakan Privasi
              </Link>
              , termasuk ketentuan pembayaran di atas.
            </label>
          </div>

          <button
            onClick={handleOrder}
            disabled={busy || !group || !terms}
            className="mt-4 w-full rounded-lg bg-emerald-600 py-3 font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:hover:bg-slate-200"
          >
            {busy
              ? "Memproses..."
              : payMode === "dp"
                ? "Pesan dan bayar DP"
                : "Pesan dan bayar lunas"}
          </button>

          {message && (
            <p className="mt-3 rounded bg-red-50 px-3 py-2 text-sm text-red-700">
              {message}
            </p>
          )}
        </section>
      </div>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-extrabold text-slate-900">
            Produk Serupa
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Rekomendasi patungan lain yang mungkin kamu suka.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/patungan/${item.slug}`}
                className="group rounded-xl border border-slate-200 bg-white p-3 transition hover:border-emerald-300 hover:shadow-sm"
              >
                <div className="relative">
                  <ProductLogo name={item.name} logoUrl={item.logo_url} />
                  {item.is_popular && (
                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                      <Flame className="h-3 w-3" aria-hidden />
                      Populer
                    </span>
                  )}
                </div>
                <p className="mt-3 line-clamp-2 font-bold text-slate-900 group-hover:text-emerald-700">
                  {item.name}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {formatRupiah(item.price_per_seat)}
                  <span className="text-slate-400">
                    /{item.period === "tahun" ? "Tahun" : "Bulan"}
                  </span>
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mt-12">
        <h2 className="text-xl font-extrabold text-slate-900">
          Pertanyaan yang Sering Diajukan
        </h2>
        <div className="mt-5 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          {faqs.map((faq) => (
            <details key={faq.q} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold text-slate-800 [&::-webkit-details-marker]:hidden">
                {faq.q}
                <ChevronDown
                  className="h-5 w-5 shrink-0 text-slate-400 transition group-open:rotate-180"
                  aria-hidden
                />
              </summary>
              <p className="px-5 pb-5 text-sm leading-relaxed text-slate-600">
                {faq.a}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
