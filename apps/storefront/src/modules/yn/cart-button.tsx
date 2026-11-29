"use client"

import Link from "next/link"
import { ShoppingCart } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useCommerce } from "@/modules/yn/commerce-provider"

export function CartButton() {
  const { count, ready } = useCommerce()
  const label = ready && count > 0 ? `Giỏ hàng, ${count} sản phẩm` : "Giỏ hàng"
  return (
    <Button nativeButton={false} variant="outline" size="icon" className="relative" render={<Link href="/cart" aria-label={label} />}>
      <ShoppingCart />
      {ready && count > 0 ? (
        <span className="absolute -top-1.5 -right-1.5 grid min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
          {count > 99 ? "99+" : count}
        </span>
      ) : null}
    </Button>
  )
}
