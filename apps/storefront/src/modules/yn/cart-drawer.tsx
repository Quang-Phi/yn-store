"use client"

import Image from "next/image"
import Link from "next/link"
import { ShoppingBag, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { findProduct } from "@/lib/catalog"
import { formatVnd } from "@/lib/money"
import { useCommerce } from "@/modules/yn/commerce-provider"
import { QtyStepper } from "@/modules/yn/qty-stepper"

export function CartDrawer() {
  const { cartOpen, cartFocus, closeCart, lines, setQty, remove } = useCommerce()
  const items = lines.flatMap((line) => {
    const product = findProduct(line.handle)
    return product && product.price != null ? [{ line, product, price: product.price }] : []
  })
  const total = items.reduce((sum, item) => sum + item.price * item.line.qty, 0)

  return (
    <Sheet open={cartOpen} onOpenChange={(open) => { if (!open) closeCart() }}>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="!w-full gap-0 overflow-hidden p-0 data-[side=right]:!w-full sm:!max-w-md"
      >
        <SheetHeader className="border-b pr-12">
          <SheetTitle>Giỏ hàng</SheetTitle>
          <SheetDescription className={items.length === 0 ? "sr-only" : undefined}>
            {items.length === 0 ? "Giỏ trống" : `${items.length} sản phẩm · ${formatVnd(total)}`}
          </SheetDescription>
          <SheetClose
            render={<Button type="button" variant="ghost" size="icon-sm" className="absolute top-3 right-3" aria-label="Đóng giỏ hàng" />}
          >
            <X />
          </SheetClose>
        </SheetHeader>
        <div className="min-h-0 flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 px-6 py-16 text-center">
              <span className="grid size-16 place-items-center rounded-2xl bg-muted text-muted-foreground">
                <ShoppingBag className="size-7" />
              </span>
              <p className="text-sm font-medium">Giỏ trống</p>
            </div>
          ) : (
            <ul>
              {items.map(({ line, product, price }) => (
                <li key={line.handle} className={`flex gap-3 border-b px-4 py-3 ${line.handle === cartFocus ? "bg-muted/70" : ""}`}>
                  <Link href={`/products/${product.handle}`} onClick={closeCart} className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-[#efeae3]">
                    <Image src={product.image} alt="" fill sizes="64px" className="object-cover" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link href={`/products/${product.handle}`} onClick={closeCart} className="line-clamp-2 text-sm font-medium hover:text-primary">
                      {product.name}
                    </Link>
                    {line.handle === cartFocus ? <p className="mt-1 text-xs text-primary">Vừa thêm</p> : null}
                    <p className="mt-1 text-sm font-semibold text-primary">{formatVnd(price)}</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <QtyStepper
                        qty={line.qty}
                        max={Math.max(line.qty, product.stock)}
                        onChange={(qty) => setQty(line.handle, Math.min(qty, Math.max(product.stock, 1)))}
                      />
                      <button type="button" className="text-xs text-muted-foreground hover:text-primary" onClick={() => remove(line.handle)}>
                        Xóa
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <SheetFooter className="border-t">
          {items.length === 0 ? null : (
            <>
              <div className="flex items-baseline justify-between text-sm">
                <span className="text-muted-foreground">Tạm tính</span>
                <span className="text-base font-semibold text-primary">{formatVnd(total)}</span>
              </div>
              <Button nativeButton={false} render={<Link href="/checkout" onClick={closeCart} />}>
                Thanh toán
              </Button>
              <Button variant="outline" nativeButton={false} render={<Link href="/cart" onClick={closeCart} />}>
                Xem giỏ hàng
              </Button>
            </>
          )}
          <Button type="button" variant={items.length === 0 ? "default" : "outline"} onClick={closeCart}>
            Tiếp tục mua sắm
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
