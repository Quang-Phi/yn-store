export type OrderStatus = "new" | "confirmed" | "shipping" | "done" | "cancelled"

export type OrderRecord = {
  code: string
  createdAt: string
  name: string
  phone: string
  email: string
  city: string
  address: string
  note: string
  payment: "cod" | "transfer"
  lines: { handle: string; name: string; price: number; qty: number; image: string }[]
  total: number
  status: OrderStatus
}

const statuses: OrderStatus[] = ["new", "confirmed", "shipping", "done", "cancelled"]

export function statusLabel(status: OrderStatus) {
  if (status === "new") return "Mới"
  if (status === "confirmed") return "Chờ giao"
  if (status === "shipping") return "Đang giao"
  if (status === "done") return "Hoàn tất"
  return "Đã hủy"
}

export function sanitizeOrder(value: unknown): OrderRecord | null {
  if (!value || typeof value !== "object") return null
  const raw = value as Partial<OrderRecord>
  if (typeof raw.code !== "string" || !/^YN\d{8,12}$/.test(raw.code)) return null
  const phone = String(raw.phone ?? "").replace(/\D/g, "")
  if (!/^0\d{9}$/.test(phone)) return null
  const name = String(raw.name ?? "").trim().slice(0, 80)
  if (name.length < 2) return null
  const lines = Array.isArray(raw.lines)
    ? raw.lines.flatMap((line) => {
        if (!line || typeof line !== "object") return []
        const item = line as OrderRecord["lines"][number]
        if (typeof item.handle !== "string" || typeof item.name !== "string") return []
        const qty = Math.max(1, Math.min(99, Math.round(Number(item.qty) || 1)))
        const price = Math.max(0, Math.round(Number(item.price) || 0))
        const image = typeof item.image === "string" && item.image.startsWith("/media/") ? item.image : "/media/ram.jpg"
        return [{ handle: item.handle.slice(0, 60), name: item.name.slice(0, 160), price, qty, image }]
      }).slice(0, 30)
    : []
  if (lines.length === 0) return null
  const status = statuses.includes(raw.status as OrderStatus) ? (raw.status as OrderStatus) : "new"
  return {
    code: raw.code,
    createdAt: typeof raw.createdAt === "string" ? raw.createdAt : new Date().toISOString(),
    name,
    phone,
    email: typeof raw.email === "string" ? raw.email.slice(0, 120) : "",
    city: String(raw.city ?? "").slice(0, 80),
    address: String(raw.address ?? "").slice(0, 180),
    note: String(raw.note ?? "").slice(0, 300),
    payment: raw.payment === "transfer" ? "transfer" : "cod",
    lines,
    total: lines.reduce((sum, line) => sum + line.price * line.qty, 0),
    status,
  }
}
