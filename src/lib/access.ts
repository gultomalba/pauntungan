// Tipe dan pembantu bersama untuk pengiriman akses akun (fase 1).
// Semua data akses dibaca/ditulis lewat RPC Supabase; tidak ada tabel
// akses yang bisa dibaca langsung dari klien.

export type DeliveryType = "shared_account" | "invite" | "activation_link" | "manual";

export const deliveryTypeLabels: Record<DeliveryType, string> = {
  shared_account: "Akun bersama (email + kata sandi)",
  invite: "Undangan ke email pelanggan",
  activation_link: "Tautan / kode aktivasi",
  manual: "Instruksi manual",
};

export function isDeliveryType(v: unknown): v is DeliveryType {
  return v === "shared_account" || v === "invite" || v === "activation_link" || v === "manual";
}

/** Isi rahasia yang disimpan terenkripsi di Supabase Vault (JSON). */
export type AccessSecret = {
  email?: string;
  password?: string;
  profile_name?: string;
  pin?: string;
  invite_email?: string;
  invited_at?: string;
  activation_link?: string;
  activation_code?: string;
};

export type AccessState = "none" | "active" | "expired" | "revoked";

/** Hasil RPC get_my_access_status (tanpa rahasia). */
export type MyAccessStatus = {
  state: AccessState;
  delivery_type: DeliveryType | null;
  delivered_at: string | null;
  expires_at: string | null;
};

/** Hasil RPC get_my_access (dengan rahasia, hanya untuk pemilik pesanan lunas). */
export type MyAccess = {
  delivery_type: DeliveryType;
  secret: AccessSecret | null;
  instructions: string | null;
  delivered_at: string;
  expires_at: string;
  product_name: string | null;
};

/** Hasil RPC admin_get_order_access (tanpa rahasia). */
export type AdminOrderAccess = {
  group_id: string;
  product_name: string | null;
  product_delivery_type: DeliveryType;
  group_access_active: boolean;
  group_delivery_type: DeliveryType | null;
  group_instructions: string | null;
  group_valid_until: string | null;
  grant_state: AccessState;
  grant_delivered_at: string | null;
  grant_expires_at: string | null;
};

export const fmtDate = (s: string) =>
  new Date(s).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

export const fmtDateTime = (s: string) =>
  new Date(s).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });

/** Sisa hari penuh sampai tanggal berakhir (negatif bila sudah lewat). */
export function daysLeft(expiresAt: string): number {
  return Math.ceil((new Date(expiresAt).getTime() - Date.now()) / 86_400_000);
}

export function remainingLabel(expiresAt: string): string {
  const d = daysLeft(expiresAt);
  if (d < 0) return "masa berlaku sudah berakhir";
  if (d === 0) return "berakhir hari ini";
  return `sisa ${d} hari`;
}
