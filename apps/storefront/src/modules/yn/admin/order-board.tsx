"use client"

import { useState, useTransition } from "react"

import { formatVnd } from "@/lib/money"
import { setOrderStatus } from "@/lib/order-actions"
import { statusLabel, type OrderRecord, type OrderStatus } from "@/lib/order-model"
import { Button } from "@/components/ui/button"

const statuses: OrderStatus[] = ["new", "confirmed", "shipping", "done", "cancelled"]

export function OrderBoard({ orders }: { orders: OrderRecord[] }) {
  const [rows, setRows] = useState(orders)
  const [status, setStatus] = useState<"all" | OrderStatus>("all")
  const [message, setMessage] = useState("")
  const [pending, startTransition] = useTransition()
  const shown = rows.filter((order) => status === "all" || order.status === status)

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">
        <select value={status} onChange={(event) => setStatus(event.target.value as "all" | OrderStatus)} aria-label="Lọc đơn" className="h-9 rounded-lg border bg-background px-2 text-sm">
          <option value="all">Mọi đơn</option>
          {statuses.map((item) => (
            <option key={item} value={item}>
              {statusLabel(item)}
            </option>
          ))}
        </select>
        {message ? <p className="self-center text-sm text-primary">{message}</p> : null}
      </div>
      <div className="overflow-x-auto rounded-2xl border bg-card">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b text-xs text-muted-foreground">
            <tr>
              <th className="px-3 py-2 font-medium">Đơn</th>
              <th className="px-3 py-2 font-medium">Khách</th>
              <th className="px-3 py-2 font-medium">Thanh toán</th>
              <th className="px-3 py-2 font-medium">Tổng</th>
              <th className="px-3 py-2 font-medium">Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((order) => (
              <tr key={order.code} className="border-t align-top">
                <td className="px-3 py-3">
                  <p className="font-medium">{order.code}</p>
                  <p className="text-xs text-muted-foreground">{when(order.createdAt)}</p>
                  <ul className="mt-1 text-xs text-muted-foreground">
                    {order.lines.map((line) => (
                      <li key={line.handle}>
                        {line.qty} × {line.name}
                      </li>
                    ))}
                  </ul>
                </td>
                <td className="px-3 py-3">
                  <p>{order.name}</p>
                  <p className="text-xs text-muted-foreground">{order.phone}</p>
                  <p className="text-xs text-muted-foreground">{order.address}, {order.city}</p>
                </td>
                <td className="px-3 py-3">{order.payment === "cod" ? "Tiền mặt" : "Chuyển khoản"}</td>
                <td className="px-3 py-3 font-medium">{formatVnd(order.total)}</td>
                <td className="px-3 py-3">
                  <select
                    value={order.status}
                    aria-label={`Trạng thái ${order.code}`}
                    onChange={(event) => {
                      const next = event.target.value as OrderStatus
                      setRows((current) => current.map((item) => (item.code === order.code ? { ...item, status: next } : item)))
                    }}
                    className="h-8 rounded-lg border bg-background px-2 text-sm"
                  >
                    {statuses.map((item) => (
                      <option key={item} value={item}>
                        {statusLabel(item)}
                      </option>
                    ))}
                  </select>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="mt-2"
                    disabled={pending}
                    onClick={() => {
                      startTransition(async () => {
                        const result = await setOrderStatus(order.code, order.status)
                        setMessage(result.message)
                      })
                    }}
                  >
                    Lưu
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 ? <p className="px-4 py-8 text-sm text-muted-foreground">Chưa có đơn trong bộ lọc này.</p> : null}
      </div>
    </div>
  )
}

function when(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Saigon",
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(value))
}
