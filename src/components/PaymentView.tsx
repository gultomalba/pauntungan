"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { formatRupiah } from "@/lib/products";
import { waLink } from "@/lib/company";
import { fmtDate, fmtDateTime, remainingLabel, type MyAccessStatus } from "@/lib/access";
import { Check, Copy, Download, ImagePlus, Loader2, MessageCircle, Timer, X } from "lucide-react";

type Order = {
  id: string;
  amount: number;
  dp_percent: number;
  dp_amount: number;
  stage: "dp" | "settlement";
  paid_amount: number;
  unique_code: number;
  status: string;
  expires_at: string | null;
  created_at: string | null;
  reject_reason: string | null;
  groups: { seats_total: number; products: { name: string; period: string } | null } | null;
};

export default function PaymentView({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [access, setAccess] = useState<MyAccessStatus | null>(null);
  const [missing, setMissing] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [accessLoaded, setAccessLoaded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [qrLoaded, setQrLoaded] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function pickFile(f: File | null) {
    setError(null);
    if (!f) { setFile(null); setPreview(null); return; }
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) {
      setError("Format bukti harus JPG, PNG, atau WEBP.");
      return;
    }
    if (f.size > 3 * 1024 * 1024) {
      setError("Ukuran foto maksimal 3 MB.");
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const load = useCallback(async () => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      router.push("/masuk");
      return;
    }
    const { data } = await supabase
      .from("orders")
      .select(
        "id, amount, dp_percent, dp_amount, stage, paid_amount, unique_code, status, expires_at, created_at, reject_reason, groups(seats_total, products(name, period))"
      )
      .eq("id", orderId)
      .maybeSingle();
    if (!data) {
      setMissing(true);
      return;
    }
    const loaded = data as unknown as Order;
    setOrder(loaded);
    if (loaded.status === "paid") {
      const { data: status } = await supabase.rpc("get_my_access_status", { p_order_id: orderId });
      if (status) setAccess(status as MyAccessStatus);
      setAccessLoaded(true);
    } else {
      setAccessLoaded(true);
    }
  }, [orderId, router]);

  useEffect(() => {
    load();
  }, [load]);

  async function submitProof() {
    if (!file || !order) return;
    if (file.size > 3 * 1024 * 1024) {
      setError("Ukuran foto maksimal 3 MB.");
      return;
    }
    setBusy(true);
    setError(null);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      router.push("/masuk");
      return;
    }
    const ext = (file.name.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
    const path = `${user.id}/${order.id}-${Date.now()}.${ext}`;
    const up = await supabase.storage.from("payment-proofs").upload(path, file, { contentType: file.type });
    if (up.error) {
      setError("Gagal mengunggah foto. Pastikan formatnya JPG, PNG, atau WEBP.");
      setBusy(false);
      return;
    }
    const { error } = await supabase.rpc("submit_payment_proof", { p_order_id: order.id, p_path: path });
    if (error) setError(error.message);
    else {
      setFile(null);
      setPreview(null);
      await load();
    }
    setBusy(false);
  }

  if (missing) {
    return (
      <div className="text-center">
        <p className="text-slate-600">Pesanan tidak ditemukan.</p>
        <Link href="/pesanan" className="mt-3 inline-block font-semibold text-emerald-700 hover:underline">
          Ke pesanan saya
        </Link>
      </div>
    );
  }
  if (!order) return (
    <div className="animate-pulse" aria-label="Memuat halaman pembayaran">
      <div className="grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (<div key={i} className="h-16 rounded-xl border border-slate-200 bg-white" />))}
      </div>
      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5"><div className="mx-auto aspect-[3/4] w-full max-w-xs rounded-lg bg-slate-200" /><div className="mx-auto mt-4 h-3 w-2/3 rounded bg-slate-200" /></div>
        <div className="text-center"><div className="mx-auto h-7 w-1/2 rounded bg-slate-200" /><div className="mx-auto mt-3 h-4 w-1/3 rounded bg-slate-200" /><div className="mt-4 rounded-xl bg-emerald-50 p-4"><div className="mx-auto h-4 w-1/2 rounded bg-slate-200" /><div className="mx-auto mt-3 h-9 w-2/3 rounded bg-slate-200" /></div><div className="mt-3 h-20 rounded-xl border border-amber-200 bg-amber-50" /><div className="mt-5 h-36 rounded-xl border-2 border-dashed border-slate-200 bg-white" /><div className="mt-3 h-12 rounded-lg bg-slate-200" /></div>
      </div>
    </div>
  );

  const name = order.groups?.products?.name ?? "Layanan";
  const due = order.stage === "dp" ? order.dp_amount : order.amount - order.dp_amount;
  const total = due + order.unique_code;
  const isFull = order.dp_percent === 100;
  const title = order.stage === "settlement" ? "Bayar pelunasan" : isFull ? "Bayar lunas" : `Bayar DP ${order.dp_percent}%`;

  const statusLabel: Record<string, string> = {
    pending: "Menunggu pembayaran",
    awaiting_verification: "Menunggu verifikasi",
    dp_paid: "DP terverifikasi",
    paid: "Lunas",
    cancelled: "Dibatalkan",
    refunded: "Dikembalikan",
  };
  const contextCard = (
    <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
      <p className="-mx-5 -mt-5 rounded-t-xl bg-emerald-600 px-5 py-3 text-center text-base font-extrabold text-white">Ringkasan pesanan</p>
      <dl className="mt-3 grid gap-3 text-center text-sm sm:grid-cols-2">
        <div><dt className="text-slate-500">Produk</dt><dd className="font-semibold text-slate-900">{name}</dd></div>
        <div><dt className="text-slate-500">Nomor pesanan</dt><dd className="font-semibold text-slate-900">#{order.id.slice(0, 8)}</dd></div>
        <div><dt className="text-slate-500">Paket</dt><dd className="font-semibold text-slate-900">1 {order.groups?.products?.period === "tahun" ? "tahun" : "bulan"}{order.groups?.seats_total ? `, untuk ${order.groups.seats_total} user` : ""}</dd></div>
        <div><dt className="text-slate-500">Total harga</dt><dd className="font-semibold text-slate-900">{formatRupiah(order.amount)}</dd></div>
        <div><dt className="text-slate-500">Sudah dibayar</dt><dd className="font-semibold text-slate-900">{formatRupiah(order.paid_amount)}</dd></div>
        <div><dt className="text-slate-500">Tahap / status</dt><dd className="font-semibold text-slate-900">{order.stage === "settlement" ? "Pelunasan" : isFull ? "Lunas" : `DP ${order.dp_percent}%`} · {statusLabel[order.status] ?? order.status}</dd></div>
        {order.created_at && (<div><dt className="text-slate-500">Dipesan pada</dt><dd className="font-semibold text-slate-900">{fmtDateTime(order.created_at)}</dd></div>)}
        {order.expires_at && order.status !== "paid" && (<div><dt className="text-slate-500">Batas bayar</dt><dd className="font-semibold text-slate-900">{fmtDateTime(order.expires_at)} WIB</dd></div>)}
      </dl>
    </div>
  );
  const waButton = (
    <a href={waLink(`Halo pa(un)tungan, saya mau bertanya soal pesanan ${order.id.slice(0, 8)} (${name}).`)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-700">
      <MessageCircle size={18} /> Hubungi admin via WhatsApp
    </a>
  );
  const ordersButton = (
    <Link href="/pesanan" className="inline-block rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-800 hover:border-emerald-600 hover:text-emerald-700">Ke pesanan saya</Link>
  );

  if (order.status === "paid") {
    if (!accessLoaded) {
      return (<div><div className="animate-pulse rounded-xl border border-slate-200 bg-white p-6 text-center"><p className="font-semibold text-slate-600">Memuat status...</p><div className="mx-auto mt-4 h-3 w-2/3 rounded bg-slate-200" /><div className="mx-auto mt-2 h-3 w-1/2 rounded bg-slate-200" /></div>{contextCard}</div>);
    }
    const accessActive = access?.state === "active" && access.expires_at;
    const revoked = access?.state === "revoked";
    const expired = access?.state === "expired";
    const panel = accessActive
      ? { cls: "border-emerald-200 bg-emerald-50", head: "text-emerald-800", body: "text-emerald-700", title: "Pembayaran lunas dikonfirmasi", text: `Aksesmu sudah tersedia, berlaku s.d. ${fmtDate(access!.expires_at!)} (${remainingLabel(access!.expires_at!)}).` }
      : revoked
        ? { cls: "border-red-200 bg-red-50", head: "text-red-800", body: "text-red-700", title: "Akses pesanan ini sudah dicabut", text: "Pembayaranmu sudah lunas, tetapi akses untuk pesanan ini sudah dicabut. Hubungi admin lewat WhatsApp bila perlu penjelasan." }
        : expired
          ? { cls: "border-amber-200 bg-amber-50", head: "text-amber-800", body: "text-amber-700", title: "Masa berlaku akses sudah berakhir", text: "Silakan pesan lagi untuk memperpanjang langgananmu." }
          : { cls: "border-sky-200 bg-sky-50", head: "text-sky-800", body: "text-sky-700", title: "Pembayaran lunas, akses sedang disiapkan", text: "Kami kabari lewat WhatsApp begitu siap, lalu akses bisa dibuka dari halaman ini." };
    return (
      <div>
        <div className={`rounded-xl border p-6 text-center ${panel.cls}`}>
          <p className={`text-lg font-bold ${panel.head}`}>{panel.title}</p>
          <p className={`mt-1 text-sm ${panel.body}`}>{name}. {panel.text}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            {accessActive && (<Link href={`/pesanan/${order.id}/akses`} className="rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-700">Lihat akses</Link>)}
            {waButton}{ordersButton}
          </div>
        </div>
        {contextCard}
      </div>
    );
  }
  if (order.status === "dp_paid") {
    return (
      <div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
          <p className="text-lg font-bold text-emerald-800">DP terverifikasi</p>
          <p className="mt-1 text-sm text-emerald-700">{name}. Sisa pembayaran {formatRupiah(order.amount - order.paid_amount)} akan ditagih setelah akun siap. Kami akan menghubungimu lewat WhatsApp.</p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">{waButton}{ordersButton}</div>
        </div>
        {contextCard}
      </div>
    );
  }
  if (order.status === "cancelled" || order.status === "refunded") {
    return (
      <div>
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-center">
          <p className="font-semibold text-slate-800">Pesanan ini sudah tidak aktif (dibatalkan, kedaluwarsa, atau dikembalikan).</p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">{waButton}<Link href="/#katalog" className="inline-block rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-700">Pesan lagi</Link>{ordersButton}</div>
        </div>
        {contextCard}
      </div>
    );
  }

  const waiting = order.status === "awaiting_verification";

  const remainMs = order.expires_at ? new Date(order.expires_at).getTime() - now : 0;
  const countdown = remainMs > 0 ? [Math.floor(remainMs/3600000), Math.floor(remainMs/60000)%60, Math.floor(remainMs/1000)%60].map((n)=>String(n).padStart(2,"0")).join(":") : "00:00:00";
  async function copyAmount() {
    try { await navigator.clipboard.writeText(String(total)); setCopied(true); setTimeout(()=>setCopied(false),2000); } catch { setCopied(false); }
  }
  return (
    <div>
    <ol className="mb-6 grid gap-3 text-sm sm:grid-cols-3">
      {["Pindai QRIS", `Bayar nominal persis ${formatRupiah(total)}`, "Unggah bukti pembayaran"].map((step,i)=>(
        <li key={step} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 font-bold text-white">{i+1}</span>{step}</li>
      ))}
    </ol>
    <div className="grid gap-8 md:grid-cols-2">
      <div className="rounded-xl border border-slate-200 bg-white p-5 text-center">
        <div className="relative mx-auto w-full max-w-xs">
          {!qrLoaded && (
            <div className="flex aspect-[3/4] w-full animate-pulse flex-col items-center justify-center gap-2 rounded-lg bg-slate-100 text-slate-500">
              <Loader2 size={28} className="animate-spin" />
              <p className="text-sm">Memuat QRIS...</p>
            </div>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/qris.png" alt="QRIS pa(un)tungan" onLoad={() => setQrLoaded(true)} className={`w-full ${qrLoaded ? "" : "hidden"}`} />
        </div>
        <p className="mt-3 text-xs text-slate-500">Pindai dengan aplikasi bank atau e-wallet apa pun yang mendukung QRIS.</p>
        <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">Nama merchant yang muncul saat memindai adalah nama terdaftar pada QRIS kami. Pastikan nominalnya persis sebelum membayar.</p>
        <a href="/qris.png" download="qris-pauntungan.png" className="mt-3 inline-flex items-center gap-2 rounded-lg border border-emerald-300 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 hover:border-emerald-600">
          <Download size={16} /> Simpan gambar QR
        </a>
      </div>

      <div className="text-center">
        <h1 className="text-xl font-extrabold text-slate-900">{title}</h1>
        <p className="mt-1 text-sm text-slate-600">{name}</p>

        <div className="mt-4 rounded-xl bg-emerald-50 p-4">
          <p className="text-sm text-emerald-800">Nominal yang harus dibayar</p>
          <div className="flex flex-wrap items-center justify-center gap-3"><p className="text-3xl font-extrabold text-emerald-900">{formatRupiah(total)}</p>
          <button type="button" onClick={copyAmount} className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-sm font-semibold text-emerald-800 hover:border-emerald-600">{copied ? <Check size={16}/> : <Copy size={16}/>} {copied ? "Tersalin" : "Salin nominal"}</button></div>
          <p className="mt-1 text-xs text-emerald-800">
            {formatRupiah(due)} + kode unik {order.unique_code}. Bayar <b>tepat sesuai nominal</b>, termasuk kode unik,
            agar pembayaranmu bisa kami cocokkan.
          </p>
          {!isFull && (
            <p className="mt-2 text-xs text-emerald-800">
              Harga total {formatRupiah(order.amount)}
              {order.stage === "dp"
                ? `. Sisa ${formatRupiah(order.amount - order.dp_amount)} dibayar saat akun siap.`
                : `. Sudah dibayar ${formatRupiah(order.paid_amount)}.`}
            </p>
          )}
        </div>

        {order.expires_at && !waiting && (
          <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <span className="inline-flex items-center gap-1.5"><Timer size={18} className="text-amber-600" /> Sisa waktu bayar <b className="text-base tabular-nums">{countdown}</b></span>
            <span className="mt-0.5 block">Bayar sebelum <b>{fmtDateTime(order.expires_at)} WIB</b>. Setelah itu pesanan dibatalkan.</span>
          </div>
        )}

        {order.status === "pending" && order.reject_reason && (
          <p className="mt-3 rounded bg-red-50 px-3 py-2 text-sm text-red-700">
            Bukti sebelumnya ditolak: {order.reject_reason}. Silakan kirim ulang.
          </p>
        )}

        {waiting && (
          <div className="mt-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Bukti pembayaran sudah kami terima dan sedang diverifikasi. Kamu bisa mengirim ulang foto di bawah kalau salah unggah.
          </div>
        )}

        <div className="mt-5">
          <p className="text-sm font-medium text-slate-700">
            {waiting ? "Kirim ulang bukti pembayaran" : "Unggah bukti pembayaran (JPG, PNG, WEBP, maks. 3 MB)"}
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
            className="hidden"
          />
          {file && preview ? (
            <div className="mt-2 flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview} alt="Pratinjau bukti pembayaran" className="h-16 w-16 rounded-lg object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-800">{file.name}</p>
                <p className="text-xs text-slate-500">{(file.size / 1024).toFixed(0)} KB</p>
                <button type="button" onClick={() => fileInputRef.current?.click()} className="mt-1 text-sm font-semibold text-emerald-700 hover:underline">Ganti gambar</button>
              </div>
              <button type="button" aria-label="Hapus gambar bukti" onClick={() => pickFile(null)} className="rounded-full border border-slate-300 p-1.5 text-slate-600 hover:border-red-400 hover:text-red-600">
                <X size={16} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => { e.preventDefault(); setDragOver(false); pickFile(e.dataTransfer.files?.[0] ?? null); }}
              className={`mt-2 flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-sm ${dragOver ? "border-emerald-500 bg-emerald-50 text-emerald-800" : "border-slate-300 bg-white text-slate-600 hover:border-emerald-500 hover:text-emerald-800"}`}
            >
              <ImagePlus size={28} />
              <span className="font-semibold">Pilih gambar bukti</span>
              <span className="text-xs">atau seret dan letakkan gambar di sini</span>
            </button>
          )}
          <button
            onClick={submitProof}
            disabled={!file || busy}
            className="mt-3 w-full rounded-lg bg-emerald-600 py-3 font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:hover:bg-slate-200"
          >
            {busy ? "Mengunggah..." : "Kirim bukti pembayaran"}
          </button>
          {!file && <p className="mt-2 text-xs text-slate-500">Pilih gambar bukti dulu untuk mengirim.</p>}
          {error && <p className="mt-3 rounded bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        </div>

        <a
          href={waLink(`Halo pa(un)tungan, saya sudah bayar pesanan ${order.id.slice(0, 8)} sebesar ${formatRupiah(total)}.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-block text-sm font-semibold text-emerald-700 hover:underline"
        >
          Ada kendala? Hubungi kami via WhatsApp
        </a>
      </div>
    </div>
    {contextCard}
    </div>
  );
}
