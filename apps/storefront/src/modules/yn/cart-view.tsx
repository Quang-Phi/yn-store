"use client"

import Image from "next/image"
import Link from "next/link"
import { Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { sampleProducts } from "@/data/catalog"
import { findProduct } from "@/lib/catalog"
import { formatVnd } from "@/lib/money"
import { useCommerce } from "@/modules/yn/commerce-provider"
import { CheckoutSteps } from "@/modules/yn/checkout-steps"
import { ProductGrid } from "@/modules/yn/product-card"
import { QtyStepper } from "@/modules/yn/qty-stepper"

export function CartView() {
  const { ready, lines, setQty, remove } = useCommerce()
  const items = lines.flatMap((line) => {
    const product = findProduct(line.handle)
    return product && product.price != null ? [{ line, product, price: product.price }] : []
  })
  const total = items.reduce((sum, item) => sum + item.price * item.line.qty, 0)
  const suggestions = sampleProducts
    .filter((product) => product.price != null && !lines.some((line) => line.handle === product.handle))
    .slice(0, 4)

  if (!ready) return <p className="mt-6 text-sm text-muted-foreground">Đang mở giỏ hàng...</p>

  return (
    <>
      <CheckoutSteps current={0} />
      {items.length === 0 ? (
        <div className="mt-6 rounded-3xl border bg-card p-6 shadow-sm sm:p-8">
          <p className="text-lg font-medium">Giỏ hàng của bạn đang trống</p>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Thêm linh kiện hoặc PC từ danh mục. Giỏ được giữ trên trình duyệt này.
          </p>
          <Button className="mt-4" nativeButton={false} render={<Link href="/" />}>
            Tiếp tục xem hàng
          </Button>
        </div>
      ) : (
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <ul className="space-y-3">
            {items.map(({ line, product, price }) => (
              <li key={line.handle} className="flex gap-3 rounded-2xl border bg-card p-3 shadow-sm">
                <Link href={`/products/${product.handle}`} className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-[#efeae3]">
                  <Image src={product.image} alt="" fill sizes="80px" className="object-cover" />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link href={`/products/${product.handle}`} className="line-clamp-2 text-sm font-medium hover:text-primary">
                    {product.name}
                  </Link>
                  <p className="mt-1 text-sm font-semibold text-primary">{formatVnd(price)}</p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <QtyStepper qty={line.qty} onChange={(qty) => setQty(line.handle, qty)} />
                    <button type="button" className="text-muted-foreground hover:text-primary" aria-label={`Xóa ${product.name}`} onClick={() => remove(line.handle)}>
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
                <p className="hidden text-sm font-semibold sm:block">{formatVnd(price * line.qty)}</p>
              </li>
            ))}
          </ul>
          <aside className="rounded-2xl border bg-card p-4 shadow-sm lg:sticky lg:top-24">
            <p className="text-sm text-muted-foreground">Tạm tính</p>
            <p className="mt-1 text-2xl font-semibold text-primary">{formatVnd(total)}</p>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              Chưa gồm phí giao. Nhân viên gọi xác nhận trước khi chuyển hàng.
            </p>
            <Button className="mt-4 w-full" nativeButton={false} render={<Link href="/checkout" />}>
              Thanh toán
            </Button>
            <Button className="mt-2 w-full" variant="outline" nativeButton={false} render={<Link href="/" />}>
              Tiếp tục xem hàng
            </Button>
          </aside>
        </div>
      )}
      <section className="mt-10">
        <h2 className="text-xl font-semibold tracking-tight">Có thể bạn cần</h2>
        <div className="mt-4">
          <ProductGrid products={suggestions} />
        </div>
      </section>
    </>
  )
}
