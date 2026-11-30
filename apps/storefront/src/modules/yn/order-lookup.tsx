"use client"

import { useEffect, useState, type FormEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { formatVnd } from "@/lib/money"
import { lookupOrder } from "@/lib/order-actions"
import { statusLabel, type OrderRecord, type OrderStatus } from "@/lib/order-model"
import { useCommerce, type StoredOrder } from "@/modules/yn/commerce-provider"
import { CheckoutSteps } from "@/modules/yn/checkout-steps"

export function OrderLookup({ initialCode = "", initialPhone = "" }: { initialCode?: string; initialPhone?: string }) {
  const router = useRouter()
  const { ready, orders, findOrder } = useCommerce()
  const [code, setCode] = useState(initialCode)
  const [phone, setPhone] = useState(initialPhone)
  const [error, setError] = useState("")

  function submit(event: FormEvent) {
    event.preventDefault()
    const nextPhone = phone.replace(/\D/g, "")
    if (!code.trim()) return setError("Nhập mã đơn.")
    if (!/^0\d{9}$/.test(nextPhone)) return setError("Số điện thoại cần 10 số, bắt đầu bằng 0.")
    if (!ready) return
    const order = findOrder(code, nextPhone)
    if (!order) return setError("Không thấy đơn khớp mã và số điện thoại trên trình duyệt này.")
    setError("")
    router.push(`/order-status/${order.code}?phone=${order.phone}`)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <form onSubmit={submit} className="rounded-3xl border bg-card p-4 shadow-sm sm:p-6">
        <h2 className="font-semibold">Tra bằng mã đơn</h2>
        <p className="mt-1 text-sm text-muted-foreground">Nhập mã nhận được sau khi đặt và số điện thoại người nhận.</p>
        <label className="mt-4 block text-sm">
          Mã đơn
          <Input value={code} onChange={(event) => setCode(event.target.value)} className="mt-1 h-10" />
        </label>
        <label className="mt-3 block text-sm">
          Số điện thoại
          <Input value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" className="mt-1 h-10" />
        </label>
        {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}
        <Button type="submit" className="mt-4">
          Tra cứu
        </Button>
      </form>
      <aside className="rounded-2xl border bg-card p-4">
        <h2 className="font-semibold">Đơn trên máy này</h2>
        {!ready ? <p className="mt-2 text-sm text-muted-foreground">Đang tải...</p> : null}
        {ready && orders.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">Chưa có đơn nào được đặt trên trình duyệt này.</p> : null}
        <ul className="mt-3 space-y-2">
          {orders.map((order) => (
            <li key={order.code}>
              <Link href={`/order-status/${order.code}?phone=${order.phone}`} className="block rounded-xl px-2 py-2 hover:bg-muted">
                <span className="block text-sm font-medium">{order.code}</span>
                <span className="text-xs text-muted-foreground">{formatVnd(order.total)} · {order.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  )
}

export function OrderDetail({ code, phone }: { code: string; phone?: string }) {
  const { ready, findOrder } = useCommerce()
  const local = ready && phone ? findOrder(code, phone) : undefined
  const [remote, setRemote] = useState<OrderRecord | null>(null)
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    if (!ready || !phone) return
    let cancel = false
    lookupOrder(code, phone).then((order) => {
      if (cancel) return
      setRemote(order)
      setChecked(true)
    })
    return () => {
      cancel = true
    }
  }, [ready, phone, code])

  if (!ready || (phone && !local && !checked)) return <p className="mt-6 text-sm text-muted-foreground">Đang mở đơn...</p>
  const order = local ?? (remote ? toStored(remote) : undefined)
  const status = remote?.status
  if (!order) {
    return (
      <div className="mt-6">
        <p className="mb-4 text-sm text-muted-foreground">
          {phone ? "Mã đơn và số điện thoại chưa khớp." : "Nhập số điện thoại đã dùng khi đặt để xem đơn."}
        </p>
        <OrderLookup initialCode={code} initialPhone={phone} />
      </div>
    )
  }
  return (
    <div className="mt-6">
      <CheckoutSteps current={2} />
      <OrderCard order={order} status={status} />
    </div>
  )
}

function OrderCard({ order, status }: { order: StoredOrder; status?: OrderStatus }) {
  const placed = new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Saigon",
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(order.createdAt))
  const steps = ["Đã đặt", "Chờ xác nhận", "Đang giao", "Hoàn tất"]
  const current = status === "done" ? 3 : status === "shipping" ? 2 : status === "confirmed" ? 1 : 0
  return (
    <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-4">
        <div className="rounded-3xl border bg-card p-4 sm:p-6">
          <p className="text-sm text-muted-foreground">Mã đơn</p>
          <p className="text-2xl font-semibold">{order.code}</p>
          <p className="mt-1 text-sm text-muted-foreground">Đặt lúc {placed} giờ Việt Nam</p>
          {status === "cancelled" ? (
            <p className="mt-4 rounded-xl bg-muted px-3 py-2 text-sm">Đơn đã hủy.</p>
          ) : (
            <ol className="mt-4 grid gap-2 sm:grid-cols-4">
              {steps.map((label, index) => (
                <li key={label} className={`rounded-xl px-3 py-2 text-sm ${index === current ? "bg-primary text-primary-foreground" : index < current ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                  {label}
                </li>
              ))}
            </ol>
          )}
          <p className="mt-4 text-sm leading-6">
            {status ? `Trạng thái: ${statusLabel(status)}. ` : "Đơn đang chờ cửa hàng gọi xác nhận. "}
            {order.payment === "cod" ? "Thanh toán tiền mặt khi nhận hàng." : "Chuyển khoản theo số tài khoản cửa hàng gửi khi gọi."}
          </p>
        </div>
        <ul className="space-y-3">
          {order.lines.map((line) => (
            <li key={line.handle} className="flex gap-3 rounded-2xl border bg-card p-3">
              <span className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-[#efeae3]">
                <Image src={line.image} alt="" fill sizes="64px" className="object-cover" />
              </span>
              <span className="min-w-0 flex-1 text-sm">
                <span className="line-clamp-2 font-medium">{line.name}</span>
                <span className="mt-1 block text-muted-foreground">Số lượng {line.qty}</span>
              </span>
              <span className="text-sm font-semibold">{formatVnd(line.price * line.qty)}</span>
            </li>
          ))}
        </ul>
      </div>
      <aside className="rounded-2xl border bg-card p-4">
        <h2 className="font-semibold">Người nhận</h2>
        <dl className="mt-3 space-y-2 text-sm">
          <div>
            <dt className="text-muted-foreground">Họ tên</dt>
            <dd>{order.name}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Điện thoại</dt>
            <dd>{order.phone}</dd>
          </div>
          {order.email ? (
            <div>
              <dt className="text-muted-foreground">Email</dt>
              <dd>{order.email}</dd>
            </div>
          ) : null}
          <div>
            <dt className="text-muted-foreground">Địa chỉ</dt>
            <dd>{order.address}, {order.city}</dd>
          </div>
          {order.note ? (
            <div>
              <dt className="text-muted-foreground">Ghi chú</dt>
              <dd>{order.note}</dd>
            </div>
          ) : null}
        </dl>
        <p className="mt-4 text-sm text-muted-foreground">Tổng</p>
        <p className="text-2xl font-semibold text-primary">{formatVnd(order.total)}</p>
        <Button className="mt-4 w-full" nativeButton={false} render={<Link href="/" />}>
          Tiếp tục xem hàng
        </Button>
      </aside>
    </div>
  )
}

function toStored(order: OrderRecord): StoredOrder {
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
  }
}
