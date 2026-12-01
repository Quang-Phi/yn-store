"use client"

import { useState, useTransition } from "react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { saveStaffOrderNote } from "@/lib/desk-actions"
import { formatVnd } from "@/lib/money"
import { recordPayment, setOrderStatus } from "@/lib/order-actions"
import { orderStatuses, paymentStatusLabel, statusLabel, type OrderRecord, type OrderStatus } from "@/lib/order-model"

export function OrderDesk({
  order,
  note,
  shopName,
  address,
  phone,
}: {
  order: OrderRecord
  note: string
  shopName: string
  address: string
  phone: string
}) {
  const [status, setStatus] = useState(order.status)
  const [paid, setPaid] = useState(order.paymentStatus)
  const [staffNote, setStaffNote] = useState(note)
  const [message, setMessage] = useState("")
  const [pending, startTransition] = useTransition()
  const when = new Date(order.createdAt).toLocaleString("vi-VN", { timeZone: "Asia/Saigon" })

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3 print:block">
        <div>
          <p className="text-sm text-muted-foreground">{shopName}</p>
          <h2 className="text-xl font-semibold">Hóa đơn {order.code}</h2>
          <p className="text-sm text-muted-foreground">{when} · {address} · {phone}</p>
        </div>
        <div className="flex gap-2 print:hidden">
          <Button type="button" variant="outline" onClick={() => window.print()}>In hóa đơn</Button>
          <Link href="/admin/don-hang" className="inline-flex h-8 items-center rounded-lg border px-3 text-sm">Sổ đơn</Link>
        </div>
      </div>
      <section className="grid gap-4 rounded-2xl border bg-card p-4 md:grid-cols-2 print:border-0 print:p-0">
        <div className="text-sm leading-6">
          <p className="font-medium">{order.name}</p>
          <p>{order.phone}{order.email ? ` · ${order.email}` : ""}</p>
          <p>{order.fulfillment === "pickup" ? "Nhận tại cửa hàng" : [order.address, order.district, order.city].filter(Boolean).join(", ")}</p>
          {order.receiverName ? <p>Nhận hộ: {order.receiverName} {order.receiverPhone}</p> : null}
          {order.note ? <p>Ghi chú khách: {order.note}</p> : null}
        </div>
        <div className="text-sm leading-6">
          <p>{order.payment === "cod" ? "Tiền mặt khi nhận" : "Chuyển khoản"} · {paymentStatusLabel(paid)}</p>
          <p>Trạng thái: {statusLabel(status)}</p>
          <p>Phí vận chuyển {formatVnd(order.shippingFee)} · Giảm {formatVnd(order.discount)}</p>
        </div>
      </section>
      <table className="w-full text-left text-sm">
        <thead className="border-b text-xs text-muted-foreground">
          <tr>
            <th className="py-2 font-medium">Hàng</th>
            <th className="py-2 font-medium">Số lượng</th>
            <th className="py-2 font-medium">Đơn giá</th>
            <th className="py-2 text-right font-medium">Thành tiền</th>
          </tr>
        </thead>
        <tbody>
          {order.lines.map((line) => (
            <tr key={line.handle} className="border-t">
              <td className="py-2">{line.name}</td>
              <td className="py-2">{line.qty}</td>
              <td className="py-2">{formatVnd(line.price)}</td>
              <td className="py-2 text-right">{formatVnd(line.price * line.qty)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-right text-lg font-semibold">Tổng {formatVnd(order.total)}</p>
      <div className="grid gap-3 rounded-2xl border bg-card p-4 print:hidden md:grid-cols-2">
        <label className="text-sm">
          Trạng thái
          <select
            value={status}
            className="mt-1 h-9 w-full rounded-lg border bg-background px-2"
            onChange={(event) => {
              const next = event.target.value as OrderStatus
              startTransition(async () => {
                const result = await setOrderStatus(order.code, next)
                setMessage(result.message)
                if (result.ok) setStatus(next)
              })
            }}
          >
            {orderStatuses.map((item) => <option key={item} value={item}>{statusLabel(item)}</option>)}
          </select>
        </label>
        {order.payment === "transfer" && paid !== "paid" ? (
          <div className="self-end">
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => {
                startTransition(async () => {
                  const result = await recordPayment(order.code)
                  setMessage(result.message)
                  if (result.ok) setPaid("paid")
                })
              }}
            >
              Đã nhận tiền
            </Button>
          </div>
        ) : null}
        <label className="block text-sm md:col-span-2">
          Ghi chú nội bộ
          <textarea value={staffNote} rows={3} onChange={(event) => setStaffNote(event.target.value)} className="mt-1 w-full rounded-lg border bg-background px-2 py-2" />
        </label>
        <Button
          type="button"
          disabled={pending}
          onClick={() => {
            startTransition(async () => {
              const result = await saveStaffOrderNote(order.code, staffNote)
              setMessage(result.message)
            })
          }}
        >
          Lưu ghi chú
        </Button>
        {message ? <p className="self-center text-sm text-primary">{message}</p> : null}
      </div>
    </div>
  )
}
