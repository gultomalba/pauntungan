"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { formatRupiah } from "@/lib/products";
import { getProductDescription } from "@/lib/productDescriptions";
import ProductLogo from "@/components/ProductLogo";

type Detail = {
  id: string;
  name: string;
  description: string | null;
  price_per_seat: number;
  period: "bulan" | "tahun";
  logo_url: string | null;
};
type Group = { id: string; seats_total: number };

export default function ProductDetail({ slug }: { slug: string }) {
  const router = useRouter();
  const [product, setProduct] = useState<Detail | null>(null);
  const [group, setGroup] = useState<Group | null>(null);
  const [state, setState] = useState<"loading" | "notfound" | "ready">("loading");
  const [payMode, setPayMode] = useState<"dp" | "full">("dp");
  const [terms, setTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    (async () => {
      const { data: p } = await supabase
        .from("products")
        .select("id, name, description, price_per_seat, period, logo_url")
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
        <Link href="/#katalog" className="mt-3 inline-block font-semibold text-emerald-700 hover:underline">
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

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <ProductLogo name={product.name} logoUrl={product.logo_url} size="lg" />

      <div>
        <Link href="/#katalog" className="text-sm text-slate-500 hover:text-emerald-700">
          &larr; Semua layanan
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900">{product.name}</h1>
        <p className="mt-2 text-3xl font-extrabold text-slate-900">
          {formatRupiah(price)}
          <span className="text-base font-normal text-slate-500"> /{per} per orang</span>
        </p>
        {group && (
          <p className="mt-2 inline-block rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700">
            Untuk {group.seats_total} user
          </p>
        )}

        <p className="mt-4 text-sm text-slate-600">
          {product.description ?? getProductDescription(slug, product.name)}
        </p>

        <fieldset className="mt-5 space-y-2">
          <legend className="text-sm font-semibold text-slate-800">Pilih cara bayar</legend>
          <label className={optionClass(payMode === "dp")}>
            <input type="radio" name="pay" checked={payMode === "dp"} onChange={() => setPayMode("dp")} className="mr-2" />
            <b>Bayar DP 20% dulu</b>: {formatRupiah(dp)} sekarang, sisa {formatRupiah(price - dp)} dibayar saat akun siap.
          </label>
          <label className={optionClass(payMode === "full")}>
            <input type="radio" name="pay" checked={payMode === "full"} onChange={() => setPayMode("full")} className="mr-2" />
            <b>Bayar lunas</b>: {formatRupiah(price)} sekarang.
          </label>
        </fieldset>

        <div className="mt-4 rounded-lg bg-slate-100 px-4 py-3 text-xs text-slate-700">
          <p className="font-semibold">Ketentuan pembayaran</p>
          <ul className="mt-1 list-disc space-y-1 pl-4">
            {payMode === "dp" ? (
              <>
                <li>DP 20% dibayar sekarang, sisa 80% dibayar saat akun siap.</li>
                <li>Jika kami gagal menyediakan akun, DP kamu dikembalikan penuh.</li>
                <li>DP tidak dikembalikan jika kamu membatalkan atau tidak melunasi setelah DP terverifikasi.</li>
              </>
            ) : (
              <>
                <li>Jika kami gagal menyediakan akun, pembayaranmu dikembalikan penuh.</li>
                <li>Pembayaran yang sudah terverifikasi tidak bisa dibatalkan sendiri. Hubungi kami lewat WhatsApp.</li>
              </>
            )}
            <li>Nominal pembayaran memuat kode unik 1-99 agar pembayaranmu bisa kami cocokkan.</li>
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
            <Link href="/syarat-ketentuan" target="_blank" className="font-semibold text-emerald-700 hover:underline">
              Syarat &amp; Ketentuan
            </Link>{" "}
            dan{" "}
            <Link href="/privasi" target="_blank" className="font-semibold text-emerald-700 hover:underline">
              Kebijakan Privasi
            </Link>
            , termasuk ketentuan pembayaran di atas.
          </label>
        </div>

        <button
          onClick={handleOrder}
          disabled={busy || !group || !terms}
          className="mt-4 w-full rounded-lg bg-emerald-600 py-3 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          {busy ? "Memproses..." : payMode === "dp" ? "Pesan dan bayar DP" : "Pesan dan bayar lunas"}
        </button>

        {message && <p className="mt-3 rounded bg-red-50 px-3 py-2 text-sm text-red-700">{message}</p>}
      </div>
    </div>
  );
}