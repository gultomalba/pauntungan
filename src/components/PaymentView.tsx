"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { formatRupiah } from "@/lib/products";
import { waLink } from "@/lib/company";
import { fmtDate, fmtDateTime, remainingLabel, type MyAccessStatus } from "@/lib/access";
import { Check, ChevronDown, Copy, Download, ImagePlus, Loader2, MessageCircle, Timer, X } from "lucide-react";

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
    if (!f) {
      if (preview) URL.revokeObjectURL(preview);
      setFile(null);
      setPreview(null);
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) {
      setError("Format bukti harus JPG, PNG, atau WEBP.");
      return;
    }
    if (f.size > 3 * 1024 * 1024) {
      setError("Ukuran foto maksimal 3 MB.");
      return;
    }
    if (preview) URL.revokeObjectURL(preview);
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  // Hitung mundur hanya tampil saat menunggu pembayaran, jadi interval
  // per detik hanya jalan pada status itu.
  const countdownActive = order?.status === "pending" && !!order.expires_at;
  useEffect(() => {
    if (!countdownActive) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [countdownActive]);

  const fetchOrder = useCallback(async () => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { kind: "redirect" } as const;
    const { data } = await supabase
      .from("orders")
      .select(
        "id, amount, dp_percent, dp_amount, stage, paid_amount, unique_code, status, expires_at, created_at, reject_reason, groups(seats_total, products(name, period))"
      )
      .eq("id", orderId)
      .maybeSingle();
    if (!data) return { kind: "missing" } as const;
    const loaded = data as unknown as Order;
    let accessStatus: MyAccessStatus | null = null;
    if (loaded.status === "paid") {
      const { data: status } = await supabase.rpc("get_my_access_status", { p_order_id: orderId });
      if (status) accessStatus = status as MyAccessStatus;
    }
    return { kind: "ok", order: loaded, access: accessStatus } as const;
  }, [orderId]);

  const applyOrder = useCallback(
    (result: Awaited<ReturnType<typeof fetchOrder>>) => {
      if (result.kind === "redirect") {
        router.push("/masuk");
        return;
      }
      if (result.kind === "missing") {
        setMissing(true);
        return;
      }
      setOrder(result.order);
      if (result.access) setAccess(result.access);
      setAccessLoaded(true);
    },
    [router]
  );

  const load = useCallback(async () => {
    applyOrder(await fetchOrder());
  }, [applyOrder, fetchOrder]);

  useEffect(() => {
    let cancelled = false;
    fetchOrder().then((result) => {
      if (!cancelled) applyOrder(result);
    });
    return () => {
      cancelled = true;
    };
  }, [applyOrder, fetchOrder]);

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
      pickFile(null);
      await load();
    }
    setBusy(false);
  }

  if (missing) {
    return (
      <div className="border border-[#d8d0bd] bg-[#fffdf6] p-6 text-center">
        <p className="font-semibold text-[#14231b]">Pesanan tidak ditemukan.</p>
        <Link href="/pesanan" className="mt-3 inline-flex min-h-11 items-center font-bold text-[#024524] underline decoration-[#83cd11] decoration-2 underline-offset-4">
          Ke pesanan saya
        </Link>
      </div>
    );
  }
  if (!order) return (
    <div className="animate-pulse" aria-label="Memuat halaman pembayaran">
      <div className="grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (<div key={i} className="h-16 border border-[#d8d0bd] bg-[#fffdf6]" />))}
      </div>
      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <div className="border border-[#d8d0bd] bg-[#fffdf6] p-5"><div className="mx-auto aspect-[3/4] w-full max-w-xs bg-[#e7dfca]" /><div className="mx-auto mt-4 h-3 w-2/3 bg-[#e7dfca]" /></div>
        <div className="text-center"><div className="mx-auto h-7 w-1/2 bg-[#e7dfca]" /><div className="mx-auto mt-3 h-4 w-1/3 bg-[#e7dfca]" /><div className="mt-4 bg-[#024524] p-4"><div className="mx-auto h-4 w-1/2 bg-[#d9e8c7]" /><div className="mx-auto mt-3 h-9 w-2/3 bg-white" /></div><div className="mt-3 h-20 border border-amber-300 bg-amber-50" /><div className="mt-5 h-36 border-2 border-dashed border-[#c9c0aa] bg-[#fffdf6]" /><div className="mt-3 h-12 rounded-md bg-[#ddd6c3]" /></div>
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
    <div className="mt-6 border border-[#d8d0bd] bg-[#fffdf6] p-5 shadow-[6px_6px_0_#e7dfca]">
      <p className="-mx-5 -mt-5 bg-[#024524] px-5 py-3 text-center text-base font-extrabold text-white">Ringkasan pesanan</p>
      <dl className="mt-3 grid gap-x-6 gap-y-3 text-center text-sm sm:grid-cols-2">
        <div><dt className="font-mono text-xs uppercase tracking-wide text-[#526258]">Produk</dt><dd className="mt-0.5 font-bold tabular-nums text-[#14231b]">{name}</dd></div>
        <div><dt className="font-mono text-xs uppercase tracking-wide text-[#526258]">Nomor pesanan</dt><dd className="mt-0.5 font-bold tabular-nums text-[#14231b]">#{order.id.slice(0, 8)}</dd></div>
        <div><dt className="font-mono text-xs uppercase tracking-wide text-[#526258]">Paket</dt><dd className="mt-0.5 font-bold tabular-nums text-[#14231b]">1 {order.groups?.products?.period === "tahun" ? "tahun" : "bulan"}{order.groups?.seats_total ? `, untuk ${order.groups.seats_total} user` : ""}</dd></div>
        <div><dt className="font-mono text-xs uppercase tracking-wide text-[#526258]">Total harga</dt><dd className="mt-0.5 font-bold tabular-nums text-[#14231b]">{formatRupiah(order.amount)}</dd></div>
        <div><dt className="font-mono text-xs uppercase tracking-wide text-[#526258]">Sudah dibayar</dt><dd className="mt-0.5 font-bold tabular-nums text-[#14231b]">{formatRupiah(order.paid_amount)}</dd></div>
        <div><dt className="font-mono text-xs uppercase tracking-wide text-[#526258]">Tahap / status</dt><dd className="mt-0.5 font-bold tabular-nums text-[#14231b]">{order.stage === "settlement" ? "Pelunasan" : isFull ? "Lunas" : `DP ${order.dp_percent}%`} · {statusLabel[order.status] ?? order.status}</dd></div>
        {order.created_at && (<div><dt className="font-mono text-xs uppercase tracking-wide text-[#526258]">Dipesan pada</dt><dd className="mt-0.5 font-bold tabular-nums text-[#14231b]">{fmtDateTime(order.created_at)}</dd></div>)}
        {order.expires_at && order.status !== "paid" && (<div><dt className="font-mono text-xs uppercase tracking-wide text-[#526258]">Batas bayar</dt><dd className="mt-0.5 font-bold tabular-nums text-[#14231b]">{fmtDateTime(order.expires_at)} WIB</dd></div>)}
      </dl>
    </div>
  );
  const waButton = (
    <a href={waLink(`Halo pa(un)tungan, saya mau bertanya soal pesanan ${order.id.slice(0, 8)} (${name}).`)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[#024524] px-4 py-2 font-bold text-white transition hover:bg-[#01351c] active:translate-y-px">
      <MessageCircle size={18} /> Hubungi admin via WhatsApp
    </a>
  );
  const ordersButton = (
    <Link href="/pesanan" className="inline-flex min-h-11 items-center rounded-md border border-[#9fb09a] bg-[#fffdf6] px-4 py-2 font-bold text-[#024524] transition hover:border-[#024524] active:translate-y-px">Ke pesanan saya</Link>
  );

  if (order.status === "paid") {
    if (!accessLoaded) {
      return (<div><div className="animate-pulse border border-[#d8d0bd] bg-[#fffdf6] p-6 text-center" role="status"><p className="font-semibold text-[#43534a]">Memuat status...</p><div className="mx-auto mt-4 h-3 w-2/3 bg-[#e7dfca]" /><div className="mx-auto mt-2 h-3 w-1/2 bg-[#e7dfca]" /></div>{contextCard}</div>);
    }
    const accessActive = access?.state === "active" && access.expires_at;
    const revoked = access?.state === "revoked";
    const expired = access?.state === "expired";
    const panel = accessActive
      ? { cls: "border-[#9fb09a] bg-[#eef5e4]", head: "text-[#024524]", body: "text-[#43534a]", title: "Pembayaran lunas dikonfirmasi", text: `Aksesmu sudah tersedia, berlaku s.d. ${fmtDate(access!.expires_at!)} (${remainingLabel(access!.expires_at!)}).` }
      : revoked
        ? { cls: "border-red-200 bg-red-50", head: "text-red-800", body: "text-red-700", title: "Akses pesanan ini sudah dicabut", text: "Pembayaranmu sudah lunas, tetapi akses untuk pesanan ini sudah dicabut. Hubungi admin lewat WhatsApp bila perlu penjelasan." }
        : expired
          ? { cls: "border-amber-200 bg-amber-50", head: "text-amber-800", body: "text-amber-700", title: "Masa berlaku akses sudah berakhir", text: "Silakan pesan lagi untuk memperpanjang langgananmu." }
          : { cls: "border-[#c9c0aa] bg-[#fffdf6]", head: "text-[#14231b]", body: "text-[#43534a]", title: "Pembayaran lunas, akses sedang disiapkan", text: "Kami kabari lewat WhatsApp begitu siap, lalu akses bisa dibuka dari halaman ini." };
    return (
      <div>
        <div className={`border p-6 text-center ${panel.cls}`}>
          <p className={`text-xl font-extrabold ${panel.head}`}>{panel.title}</p>
          <p className={`mx-auto mt-2 max-w-xl text-sm leading-6 ${panel.body}`}>{name}. {panel.text}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            {accessActive && (<Link href={`/pesanan/${order.id}/akses`} className="inline-flex min-h-11 items-center rounded-md bg-[#024524] px-4 py-2 font-bold text-white transition hover:bg-[#01351c] active:translate-y-px">Lihat akses</Link>)}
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
        <div className="border border-[#9fb09a] bg-[#eef5e4] p-6 text-center">
          <p className="text-xl font-extrabold text-[#024524]">DP terverifikasi</p>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-[#43534a]">{name}. Sisa pembayaran {formatRupiah(order.amount - order.paid_amount)} akan ditagih setelah akun siap. Kami akan menghubungimu lewat WhatsApp.</p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">{waButton}{ordersButton}</div>
        </div>
        {contextCard}
      </div>
    );
  }
  if (order.status === "cancelled" || order.status === "refunded") {
    return (
      <div>
        <div className="border border-[#d8d0bd] bg-[#fffdf6] p-6 text-center">
          <p className="font-bold text-[#14231b]">Pesanan ini sudah tidak aktif (dibatalkan, kedaluwarsa, atau dikembalikan).</p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">{waButton}<Link href="/#katalog" className="inline-flex min-h-11 items-center rounded-md bg-[#024524] px-4 py-2 font-bold text-white transition hover:bg-[#01351c] active:translate-y-px">Pesan lagi</Link>{ordersButton}</div>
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
      {[
        { label: "Pindai QRIS", href: "#qris-pembayaran" },
        { label: `Bayar nominal persis ${formatRupiah(total)}`, href: "#nominal-pembayaran" },
        { label: "Unggah bukti pembayaran", href: "#unggah-bukti" },
      ].map((step,i)=>(
        <li key={step.href} className="border border-[#d8d0bd] bg-[#fffdf6] font-semibold leading-6 text-[#24352b]">
          <a href={step.href} className="flex min-h-14 items-center gap-3 p-3 transition hover:bg-[#f7f3e8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#024524] active:bg-[#eef5e4]">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-[#83cd11] font-mono font-extrabold text-[#14231b]">{i+1}</span>
            <span className="flex-1">{step.label}</span>
            <ChevronDown size={18} aria-hidden="true" className="shrink-0 text-[#024524]" />
          </a>
        </li>
      ))}
    </ol>
    <div className="grid gap-8 md:grid-cols-2">
      <div id="qris-pembayaran" className="scroll-mt-36 border border-[#d8d0bd] bg-white p-5 text-center shadow-[6px_6px_0_#e7dfca] md:scroll-mt-24">
        <div className="relative mx-auto w-full max-w-xs">
          {!qrLoaded && (
            <div className="flex aspect-[3/4] w-full animate-pulse flex-col items-center justify-center gap-2 bg-[#f7f3e8] text-[#526258]">
              <Loader2 size={28} className="animate-spin" />
              <p className="text-sm">Memuat QRIS...</p>
            </div>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/qris.png" alt="QRIS pa(un)tungan" onLoad={() => setQrLoaded(true)} className={`w-full ${qrLoaded ? "" : "hidden"}`} />
        </div>
        <p className="mt-3 text-xs leading-5 text-[#526258]">Pindai dengan aplikasi bank atau e-wallet apa pun yang mendukung QRIS.</p>
        <p className="mt-2 border border-dashed border-[#c9c0aa] bg-[#f7f3e8] px-3 py-2 text-xs leading-5 text-[#43534a]">Nama merchant yang muncul saat memindai adalah nama terdaftar pada QRIS kami. Pastikan nominalnya persis sebelum membayar.</p>
        <a href="/qris.png" download="qris-pauntungan.png" className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-md border border-[#024524] bg-white px-4 py-2 text-sm font-bold text-[#024524] transition hover:bg-[#eef5e4] active:translate-y-px">
          <Download size={16} /> Simpan gambar QR
        </a>
      </div>

      <div className="text-center">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#14231b]">{title}</h1>
        <p className="mt-1 text-sm font-semibold text-[#526258]">{name}</p>

        <div id="nominal-pembayaran" className="mt-4 scroll-mt-36 bg-[#024524] p-5 text-white shadow-[6px_6px_0_#d9e8c7] md:scroll-mt-24">
          <p className="font-mono text-xs font-bold uppercase tracking-wide text-[#d9e8c7]">Nominal yang harus dibayar</p>
          <div className="flex flex-wrap items-center justify-center gap-3"><p className="text-3xl font-extrabold tabular-nums text-white">{formatRupiah(total)}</p>
          <button type="button" onClick={copyAmount} className="inline-flex min-h-11 items-center gap-1.5 rounded-md bg-[#83cd11] px-3 py-2 text-sm font-extrabold text-[#14231b] transition hover:bg-[#96dd2b] active:translate-y-px">{copied ? <Check size={16}/> : <Copy size={16}/>} {copied ? "Tersalin" : "Salin nominal"}</button></div>
          <p className="mt-2 text-xs leading-5 text-[#d9e8c7]">
            {formatRupiah(due)} + kode unik {order.unique_code}. Bayar <b>tepat sesuai nominal</b>, termasuk kode unik,
            agar pembayaranmu bisa kami cocokkan.
          </p>
          {!isFull && (
            <p className="mt-2 border-t border-dashed border-[#4d7a5f] pt-2 text-xs leading-5 text-[#d9e8c7]">
              Harga total {formatRupiah(order.amount)}
              {order.stage === "dp"
                ? `. Sisa ${formatRupiah(order.amount - order.dp_amount)} dibayar saat akun siap.`
                : `. Sudah dibayar ${formatRupiah(order.paid_amount)}.`}
            </p>
          )}
        </div>

        {order.expires_at && !waiting && (
          <div className="mt-3 border border-amber-300 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950">
            <span className="inline-flex items-center gap-1.5"><Timer size={18} className="text-amber-600" /> Sisa waktu bayar <b className="text-base tabular-nums">{countdown}</b></span>
            <span className="mt-0.5 block">Bayar sebelum <b>{fmtDateTime(order.expires_at)} WIB</b>. Setelah itu pesanan dibatalkan.</span>
          </div>
        )}

        {order.status === "pending" && order.reject_reason && (
          <p className="mt-3 border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-800" role="alert">
            Bukti sebelumnya ditolak: {order.reject_reason}. Silakan kirim ulang.
          </p>
        )}

        {waiting && (
          <div className="mt-4 border border-amber-300 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950">
            Bukti pembayaran sudah kami terima dan sedang diverifikasi. Kamu bisa mengirim ulang foto di bawah kalau salah unggah.
          </div>
        )}

        <div id="unggah-bukti" className="mt-5 scroll-mt-36 md:scroll-mt-24">
          <p className="text-sm font-bold text-[#24352b]">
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
            <div className="mt-2 flex items-center gap-3 border border-[#d8d0bd] bg-[#fffdf6] p-3 text-left">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview} alt="Pratinjau bukti pembayaran" className="h-16 w-16 object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-[#14231b]">{file.name}</p>
                <p className="text-xs text-[#526258]">{(file.size / 1024).toFixed(0)} KB</p>
                <button type="button" onClick={() => fileInputRef.current?.click()} className="mt-1 inline-flex min-h-11 items-center text-sm font-bold text-[#024524] underline decoration-[#83cd11] decoration-2 underline-offset-4">Ganti gambar</button>
              </div>
              <button type="button" aria-label="Hapus gambar bukti" onClick={() => pickFile(null)} className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md border border-[#c9c0aa] text-[#43534a] transition hover:border-red-500 hover:text-red-700 active:translate-y-px">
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
              className={`mt-2 flex min-h-36 w-full flex-col items-center justify-center gap-2 border-2 border-dashed px-4 py-6 text-sm transition ${dragOver ? "border-[#024524] bg-[#eef5e4] text-[#024524]" : "border-[#b9ad8f] bg-[#fffdf6] text-[#43534a] hover:border-[#024524] hover:text-[#024524]"}`}
            >
              <ImagePlus size={28} />
              <span className="font-semibold">Pilih gambar bukti</span>
              <span className="text-xs">atau seret dan letakkan gambar di sini</span>
            </button>
          )}
          <button
            onClick={submitProof}
            disabled={!file || busy}
            className="mt-3 min-h-12 w-full rounded-md bg-[#024524] px-5 py-3 font-extrabold text-white transition hover:bg-[#01351c] active:translate-y-px disabled:cursor-not-allowed disabled:bg-[#ddd6c3] disabled:text-[#43534a] disabled:hover:bg-[#ddd6c3]"
          >
            {busy ? "Mengunggah..." : "Kirim bukti pembayaran"}
          </button>
          {!file && <p className="mt-2 text-xs text-[#526258]">Pilih gambar bukti dulu untuk mengirim.</p>}
          {error && <p className="mt-3 border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-800" role="alert">{error}</p>}
        </div>

        <a
          href={waLink(`Halo pa(un)tungan, saya sudah bayar pesanan ${order.id.slice(0, 8)} sebesar ${formatRupiah(total)}.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex min-h-11 items-center text-sm font-bold text-[#024524] underline decoration-[#83cd11] decoration-2 underline-offset-4"
        >
          Ada kendala? Hubungi kami via WhatsApp
        </a>
      </div>
    </div>
    {contextCard}
    </div>
  );
}
