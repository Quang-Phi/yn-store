import shop from "@/data/shop-settings.json"

export const cities = ["TP. Hồ Chí Minh", "Hà Nội", "Đà Nẵng", "Cần Thơ", "Hải Phòng", "Biên Hòa", "Khác"] as const

export const holdHours = 24

export const pickupPoint = {
  name: shop.name,
  address: shop.address,
  hours: shop.hours,
  phone: shop.phoneDisplay,
}

export type Fulfillment = "delivery" | "pickup"
export type ShippingSpeed = "standard" | "fast"

export type CheckoutDraft = {
  name: string
  phone: string
  email: string
  citizenId: string
  fulfillment: Fulfillment
  city: string
  district: string
  address: string
  shipping: ShippingSpeed
  install: boolean
  installment: boolean
  invoice: boolean
  company: string
  taxCode: string
  invoiceAddress: string
  promo: string
  otherReceiver: boolean
  receiverName: string
  receiverPhone: string
  note: string
}

export const emptyDraft: CheckoutDraft = {
  name: "",
  phone: "",
  email: "",
  citizenId: "",
  fulfillment: "delivery",
  city: "TP. Hồ Chí Minh",
  district: "",
  address: "",
  shipping: "standard",
  install: false,
  installment: false,
  invoice: false,
  company: "",
  taxCode: "",
  invoiceAddress: "",
  promo: "",
  otherReceiver: false,
  receiverName: "",
  receiverPhone: "",
  note: "",
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function phoneDigits(value: string) {
  return value.replace(/\D/g, "")
}

export function validPhone(value: string) {
  return /^0\d{9}$/.test(phoneDigits(value))
}

export function validEmail(value: string) {
  return emailPattern.test(value.trim())
}

export function shippingFee(draft: Pick<CheckoutDraft, "fulfillment" | "city" | "shipping">) {
  if (draft.fulfillment === "pickup") return 0
  const fast = draft.shipping === "fast"
  const inner = draft.city === "TP. Hồ Chí Minh"
  if (fast) return inner ? 50_000 : 80_000
  return inner ? 30_000 : 50_000
}

export function shippingLabel(draft: Pick<CheckoutDraft, "fulfillment" | "shipping">) {
  if (draft.fulfillment === "pickup") return "Nhận tại cửa hàng"
  return draft.shipping === "fast" ? "Giao nhanh" : "Vận chuyển tiêu chuẩn"
}

export function applyPromo(code: string, merchandise: number, fee: number) {
  const key = code.trim().toUpperCase()
  if (!key) return { label: "", discount: 0, fee }
  if (key === "YN10") {
    return { label: "YN10 · giảm 10%, tối đa 500.000đ", discount: Math.min(500_000, Math.round(merchandise * 0.1)), fee }
  }
  if (key === "FREESHIP") return { label: "FREESHIP · miễn phí vận chuyển", discount: 0, fee: 0 }
  return null
}

export function addressReady(draft: CheckoutDraft) {
  if (draft.fulfillment === "pickup") return true
  return cities.includes(draft.city as (typeof cities)[number]) && draft.district.trim().length >= 2 && draft.address.trim().length >= 8
}

export function parseDraft(value: unknown): CheckoutDraft | null {
  if (!value || typeof value !== "object") return null
  const raw = value as Partial<CheckoutDraft>
  const fulfillment = raw.fulfillment === "pickup" ? "pickup" : raw.fulfillment === "delivery" ? "delivery" : null
  if (!fulfillment) return null
  const city = String(raw.city ?? "")
  if (fulfillment === "delivery" && !cities.includes(city as (typeof cities)[number])) return null
  return {
    name: String(raw.name ?? "").trim().slice(0, 80),
    phone: phoneDigits(String(raw.phone ?? "")),
    email: String(raw.email ?? "").trim().toLowerCase().slice(0, 120),
    citizenId: String(raw.citizenId ?? "").replace(/\D/g, "").slice(0, 12),
    fulfillment,
    city: fulfillment === "pickup" ? "TP. Hồ Chí Minh" : city,
    district: String(raw.district ?? "").trim().slice(0, 80),
    address: String(raw.address ?? "").trim().slice(0, 180),
    shipping: raw.shipping === "fast" ? "fast" : "standard",
    install: raw.install === true,
    installment: raw.installment === true,
    invoice: raw.invoice === true,
    company: String(raw.company ?? "").trim().slice(0, 120),
    taxCode: String(raw.taxCode ?? "").replace(/\D/g, "").slice(0, 13),
    invoiceAddress: String(raw.invoiceAddress ?? "").trim().slice(0, 180),
    promo: String(raw.promo ?? "").trim().slice(0, 20),
    otherReceiver: raw.otherReceiver === true,
    receiverName: String(raw.receiverName ?? "").trim().slice(0, 80),
    receiverPhone: phoneDigits(String(raw.receiverPhone ?? "")),
    note: String(raw.note ?? "").trim().slice(0, 300),
  }
}

export function draftProblems(draft: CheckoutDraft) {
  if (draft.name.length < 2) return "Nhập họ tên người đặt."
  if (!validPhone(draft.phone)) return "Số điện thoại cần 10 số, bắt đầu bằng 0."
  if (!validEmail(draft.email)) return "Nhập email để nhận mã đơn và thông báo giao hàng."
  if (draft.citizenId && !/^\d{9}$|^\d{12}$/.test(draft.citizenId)) return "CCCD hoặc CMND gồm 9 hoặc 12 số, hoặc để trống."
  if (draft.fulfillment === "delivery") {
    if (!cities.includes(draft.city as (typeof cities)[number])) return "Chọn tỉnh hoặc thành phố."
    if (draft.district.trim().length < 2) return "Nhập phường hoặc xã."
    if (draft.address.trim().length < 8) return "Nhập số nhà và tên đường."
  }
  if (draft.invoice) {
    if (draft.company.length < 2) return "Nhập tên công ty trên hóa đơn."
    if (!/^\d{10}$|^\d{13}$/.test(draft.taxCode)) return "Mã số thuế gồm 10 hoặc 13 số."
    if (draft.invoiceAddress.length < 8) return "Nhập địa chỉ trên hóa đơn."
  }
  if (draft.promo.trim() && !applyPromo(draft.promo, 0, 0)) return "Mã giảm không dùng được. Đang có YN10 và FREESHIP, hoặc để trống."
  if (draft.otherReceiver) {
    if (draft.receiverName.length < 2) return "Nhập tên người nhận hộ."
    if (!validPhone(draft.receiverPhone)) return "Số điện thoại người nhận hộ cần 10 số, bắt đầu bằng 0."
  }
  return ""
}
