"use client"

import { useState, type ComponentProps } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { findProduct } from "@/lib/catalog"
import { recordOrder } from "@/lib/order-actions"
import { formatVnd } from "@/lib/money"
import { useCommerce, type OrderInput } from "@/modules/yn/commerce-provider"
import { CheckoutSteps } from "@/modules/yn/checkout-steps"

const cities = ["TP. Hồ Chí Minh", "Hà Nội", "Đà Nẵng", "Cần Thơ", "Hải Phòng", "Biên Hòa", "Khác"]

export function CheckoutForm() {
  const router = useRouter()
  const { ready, lines, placeOrder } = useCommerce()
  const [payment, setPayment] = useState<OrderInput["payment"]>("cod")
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)
  const items = lines.flatMap((line) => {
    if (!line.selected) return []
    const product = findProduct(line.handle)
    return product && product.price != null ? [{ ...line, name: product.name, price: product.price, image: product.image }] : []
  })
  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0)

  if (!ready) return <p className="mt-6 text-sm text-muted-foreground">Đang mở giỏ hàng...</p>
  if (items.length === 0) {
    return (
      <>
        <CheckoutSteps current={1} />
        <div className="mt-6 rounded-3xl border bg-card p-6">
          <p className="font-medium">
            {lines.length > 0 ? "Chưa chọn sản phẩm để thanh toán" : "Chưa có sản phẩm để thanh toán"}
          </p>
          <Button className="mt-4" nativeButton={false} render={<Link href="/cart" />}>
            Về giỏ hàng
          </Button>
        </div>
      </>
    )
  }

  async function submit(formData: FormData) {
    const name = String(formData.get("name") ?? "").trim()
    const phone = String(formData.get("phone") ?? "").replace(/\D/g, "")
    const email = String(formData.get("email") ?? "").trim()
    const city = String(formData.get("city") ?? "")
    const address = String(formData.get("address") ?? "").trim()
    const note = String(formData.get("note") ?? "").trim()
    if (name.length < 2) return setError("Nhập họ tên người nhận.")
    if (!/^0\d{9}$/.test(phone)) return setError("Số điện thoại cần 10 số, bắt đầu bằng 0.")
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("Email chưa đúng định dạng.")
    if (!city) return setError("Chọn tỉnh hoặc thành phố.")
    if (address.length < 8) return setError("Nhập địa chỉ nhận hàng cụ thể hơn.")
    setError("")
    setPending(true)
    const order = placeOrder({ name, phone, email, city, address, note, payment })
    if (!order) {
      setPending(false)
      setError("Giỏ hàng vừa trống. Quay lại để chọn sản phẩm.")
      return
    }
    await recordOrder({ ...order, status: "new" })
    router.push(`/order-status/${order.code}?phone=${order.phone}`)
  }

  return (
    <>
      <CheckoutSteps current={1} />
      <form action={submit} className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4 rounded-3xl border bg-card p-4 shadow-sm sm:p-6">
          <h2 className="font-semibold">Thông tin nhận hàng</h2>
          <Field label="Họ tên" name="name" autoComplete="name" />
          <Field label="Số điện thoại" name="phone" inputMode="tel" autoComplete="tel" />
          <Field label="Email" name="email" type="email" autoComplete="email" optional />
          <label className="block text-sm">
            Tỉnh / thành phố
            <select name="city" defaultValue="TP. Hồ Chí Minh" className="mt-1 h-10 w-full rounded-lg border bg-card px-3">
              {cities.map((city) => (
                <option key={city}>{city}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            Địa chỉ
            <textarea name="address" required rows={3} className="mt-1 w-full rounded-lg border px-3 py-2" placeholder="Số nhà, đường, phường" />
          </label>
          <label className="block text-sm">
            Ghi chú
            <textarea name="note" rows={2} className="mt-1 w-full rounded-lg border px-3 py-2" placeholder="Giờ nhận, lắp ráp, xuất hóa đơn" />
          </label>
          <fieldset>
            <legend className="text-sm font-semibold">Thanh toán</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              <PayOption value="cod" current={payment} title="Tiền mặt khi nhận" text="Kiểm tra hàng rồi thanh toán" onPick={setPayment} />
              <PayOption value="transfer" current={payment} title="Chuyển khoản" text="Cửa hàng gửi số tài khoản khi gọi xác nhận" onPick={setPayment} />
            </div>
          </fieldset>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <Button type="submit" disabled={pending}>
            {pending ? "Đang đặt hàng..." : "Đặt hàng"}
          </Button>
          <p className="text-xs leading-5 text-muted-foreground">
            Đơn lưu trên trình duyệt này để tra cứu bằng mã và số điện thoại. Nhân viên gọi xác nhận trước khi giao.
          </p>
        </div>
        <aside className="rounded-2xl border bg-card p-4 shadow-sm lg:sticky lg:top-[var(--site-header)]">
          <h2 className="font-semibold">Đơn hàng</h2>
          <ul className="mt-3 space-y-3">
            {items.map((item) => (
              <li key={item.handle} className="flex gap-2 text-sm">
                <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-[#efeae3]">
                  <Image src={item.image} alt="" fill sizes="48px" className="object-cover" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2">{item.name}</span>
                  <span className="text-muted-foreground"> × {item.qty}</span>
                </span>
                <span className="font-medium">{formatVnd(item.price * item.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center justify-between border-t pt-3">
            <span className="text-sm text-muted-foreground">Tạm tính</span>
            <span className="text-lg font-semibold text-primary">{formatVnd(total)}</span>
          </div>
        </aside>
      </form>
    </>
  )
}

function Field({
  label,
  name,
  optional,
  ...props
}: { label: string; name: string; optional?: boolean } & ComponentProps<"input">) {
  return (
    <label className="block text-sm">
      {label}
      {optional ? <span className="text-muted-foreground"> (không bắt buộc)</span> : null}
      <Input name={name} required={!optional} className="mt-1 h-10" {...props} />
    </label>
  )
}

function PayOption({
  value,
  current,
  title,
  text,
  onPick,
}: {
  value: OrderInput["payment"]
  current: OrderInput["payment"]
  title: string
  text: string
  onPick: (value: OrderInput["payment"]) => void
}) {
  const active = value === current
  return (
    <label className={`cursor-pointer rounded-2xl border p-3 ${active ? "border-primary ring-2 ring-primary" : ""}`}>
      <input type="radio" name="payment" className="sr-only" checked={active} onChange={() => onPick(value)} />
      <span className="block text-sm font-medium">{title}</span>
      <span className="mt-1 block text-xs leading-5 text-muted-foreground">{text}</span>
    </label>
  )
}
