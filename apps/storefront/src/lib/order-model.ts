export type OrderStatus =
  | "new"
  | "awaiting_payment"
  | "confirmed"
  | "shipping"
  | "done"
  | "cancelled"
  | "expired"

export type PaymentStatus = "unpaid" | "cod_due" | "paid"
export type Fulfillment = "delivery" | "pickup"

export type OrderRecord = {
  code: string
  createdAt: string
  name: string
  phone: string
  email: string
  citizenId: string
  fulfillment: Fulfillment
  city: string
  district: string
  address: string
  note: string
  install: boolean
  receiverName: string
  receiverPhone: string
  payment: "cod" | "transfer"
  paymentStatus: PaymentStatus
  shippingFee: number
  discount: number
  holdUntil: string | null
  idempotencyKey: string
  lines: { handle: string; name: string; price: number; qty: number; image: string }[]
  total: number
  status: OrderStatus
}

export const orderStatuses: OrderStatus[] = [
  "new",
  "awaiting_payment",
  "confirmed",
  "shipping",
  "done",
  "cancelled",
  "expired",
]

export function statusLabel(status: OrderStatus) {
  if (status === "new") return "Mới"
  if (status === "awaiting_payment") return "Chờ thanh toán"
  if (status === "confirmed") return "Đã xác nhận"
  if (status === "shipping") return "Đang giao"
  if (status === "done") return "Hoàn tất"
  if (status === "expired") return "Đã đóng"
  return "Đã hủy"
}

export function paymentStatusLabel(status: PaymentStatus) {
  if (status === "paid") return "Đã nhận tiền"
  if (status === "cod_due") return "Thu khi giao"
  return "Chưa nhận tiền"
}

export function orderView(order: OrderRecord) {
  return {
    code: order.code,
    createdAt: order.createdAt,
    name: order.name,
    phone: order.phone,
    email: order.email,
    city: order.city,
    address: order.address,
    note: order.note,
    payment: order.payment,
    lines: order.lines,
    total: order.total,
    status: order.status,
    fulfillment: order.fulfillment,
    district: order.district,
    shippingFee: order.shippingFee,
    discount: order.discount,
    paymentStatus: order.paymentStatus,
    holdUntil: order.holdUntil,
    citizenId: order.citizenId,
    install: order.install,
    receiverName: order.receiverName,
    receiverPhone: order.receiverPhone,
  }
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
        const qty = Math.round(Number(item.qty))
        const price = Math.round(Number(item.price))
        if (!Number.isFinite(qty) || qty < 1 || qty > 99 || !Number.isFinite(price) || price < 0) return []
        const image = typeof item.image === "string" && item.image.startsWith("/media/") ? item.image : "/media/ram.jpg"
        return [{ handle: item.handle.slice(0, 60), name: item.name.slice(0, 160), price, qty, image }]
      }).slice(0, 30)
    : []
  if (lines.length === 0) return null
  const status = orderStatuses.includes(raw.status as OrderStatus) ? (raw.status as OrderStatus) : "new"
  const payment = raw.payment === "transfer" ? "transfer" : "cod"
  const paymentStatus =
    raw.paymentStatus === "paid" || raw.paymentStatus === "cod_due" || raw.paymentStatus === "unpaid"
      ? raw.paymentStatus
      : payment === "cod"
        ? "cod_due"
        : "unpaid"
  const shippingFee = Math.max(0, Math.min(5_000_000, Math.round(Number(raw.shippingFee) || 0)))
  const discount = Math.max(0, Math.min(50_000_000, Math.round(Number(raw.discount) || 0)))
  const merchandise = lines.reduce((sum, line) => sum + line.price * line.qty, 0)
  const fulfillment = raw.fulfillment === "pickup" ? "pickup" : "delivery"
  return {
    code: raw.code,
    createdAt: typeof raw.createdAt === "string" ? raw.createdAt : new Date().toISOString(),
    name,
    phone,
    email: typeof raw.email === "string" ? raw.email.slice(0, 120) : "",
    citizenId: String(raw.citizenId ?? "").replace(/\D/g, "").slice(0, 12),
    fulfillment,
    city: String(raw.city ?? "").slice(0, 80),
    district: String(raw.district ?? "").slice(0, 80),
    address: String(raw.address ?? "").slice(0, 180),
    note: String(raw.note ?? "").slice(0, 300),
    install: raw.install === true,
    receiverName: String(raw.receiverName ?? "").slice(0, 80),
    receiverPhone: String(raw.receiverPhone ?? "").replace(/\D/g, "").slice(0, 10),
    payment,
    paymentStatus,
    shippingFee,
    discount,
    holdUntil: typeof raw.holdUntil === "string" && raw.holdUntil ? raw.holdUntil : null,
    idempotencyKey: typeof raw.idempotencyKey === "string" ? raw.idempotencyKey.slice(0, 80) : "",
    lines,
    total: Math.max(0, merchandise - discount + shippingFee),
    status,
  }
}
