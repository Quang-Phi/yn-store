import type { Metadata } from "next"
import Link from "next/link"

import { formatVnd } from "@/lib/money"
import { readOrders } from "@/lib/orders"
import { lowStockAt } from "@/lib/stock"
import { adminProducts } from "@/modules/yn/admin/model"
import { AdminHeader } from "@/modules/yn/admin-nav"

export const metadata: Metadata = { title: "Bảng điều khiển" }
export const instant = false

export default async function AdminHomePage() {
  const products = adminProducts()
  const selling = products.filter((product) => !product.hidden && product.price != null)
  const out = selling.filter((product) => product.stock <= 0)
  const low = selling.filter((product) => product.stock > 0 && product.stock <= lowStockAt)
  const value = selling.reduce((sum, product) => sum + (product.price ?? 0) * product.stock, 0)
  const orders = await readOrders()
  const fresh = orders.filter((order) => order.status === "new")
  const stats = [
    { label: "Mã đang bán", value: String(selling.length), href: "/admin/hang-hoa" },
    { label: "Hết hàng", value: String(out.length), href: "/admin/ton-kho" },
    { label: "Sắp hết", value: String(low.length), href: "/admin/ton-kho" },
    { label: "Giá trị tồn", value: formatVnd(value), href: "/admin/ton-kho" },
    { label: "Đơn mới", value: String(fresh.length), href: "/admin/don-hang" },
  ]

  return (
    <div className="px-4 py-6 lg:px-8">
      <AdminHeader
        title="Bảng điều khiển"
        text="Hàng hóa, tồn kho, ảnh, đơn, menu và thiết lập cửa hàng nằm trong cùng một khu quản trị."
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="rounded-2xl border bg-card px-4 py-3 hover:border-primary/40">
            <p className="text-xs text-muted-foreground">{stat.label}</p>
            <p className="mt-1 text-xl font-semibold tracking-tight">{stat.value}</p>
          </Link>
        ))}
      </div>
      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <section className="rounded-2xl border bg-card">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <h2 className="font-semibold">Sắp hết hàng</h2>
            <Link href="/admin/ton-kho" className="text-sm text-primary hover:underline">
              Mở tồn kho
            </Link>
          </div>
          <ul className="divide-y">
            {low.slice(0, 6).map((product) => (
              <li key={product.handle}>
                <Link href={`/admin/hang-hoa/${product.handle}`} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm hover:bg-muted">
                  <span className="line-clamp-1">{product.name}</span>
                  <span className="shrink-0 font-medium text-primary">Còn {product.stock}</span>
                </Link>
              </li>
            ))}
            {low.length === 0 ? <li className="px-4 py-6 text-sm text-muted-foreground">Không có mã nào dưới ngưỡng {lowStockAt}.</li> : null}
          </ul>
        </section>
        <section className="rounded-2xl border bg-card">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <h2 className="font-semibold">Đơn mới</h2>
            <Link href="/admin/don-hang" className="text-sm text-primary hover:underline">
              Sổ đơn
            </Link>
          </div>
          <ul className="divide-y">
            {fresh.slice(0, 6).map((order) => (
              <li key={order.code} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                <span>
                  <span className="font-medium">{order.code}</span>
                  <span className="mt-0.5 block text-muted-foreground">{order.name}</span>
                </span>
                <span className="font-medium">{formatVnd(order.total)}</span>
              </li>
            ))}
            {fresh.length === 0 ? <li className="px-4 py-6 text-sm text-muted-foreground">Chưa có đơn mới trong sổ.</li> : null}
          </ul>
        </section>
      </div>
    </div>
  )
}
