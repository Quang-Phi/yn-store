import Link from "next/link"
import { ShoppingCart } from "lucide-react"

import type { MenuNode } from "@/data/menu"
import { shop } from "@/data/shop"
import { Button } from "@/components/ui/button"
import { AccountActions } from "@/modules/yn/account-actions"
import { MegaMenu } from "@/modules/yn/mega-menu"
import { MobileNav } from "@/modules/yn/mobile-nav"
import { SearchBox } from "@/modules/yn/search-box"

export function SiteHeader({ menu }: { menu: MenuNode[] }) {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
      <div className="hidden bg-primary text-primary-foreground lg:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 text-sm">
          <Link href="/pages/chinh-sach-bao-hanh-doi-tra" className="hover:underline">
            Chính sách bảo hành và đổi trả
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/pc-builder" className="font-medium hover:underline">
              Xây dựng cấu hình PC
            </Link>
            <a href={shop.phoneTel}>{shop.phoneDisplay}</a>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-3">
        <div className="flex items-center gap-3">
          <MobileNav menu={menu} />
          <Link href="/" className="flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-xl bg-primary text-sm font-bold text-primary-foreground">
              YN
            </span>
            <span className="text-lg font-semibold tracking-tight">YN Store</span>
          </Link>
          <SearchBox className="ml-auto hidden min-w-0 flex-1 md:flex md:max-w-xl" />
          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <Button
              nativeButton={false}
              variant="outline"
              size="icon"
              render={<Link href="/cart" aria-label="Giỏ hàng" />}
            >
              <ShoppingCart />
            </Button>
            <AccountActions className="hidden items-center gap-2 sm:flex" />
          </div>
        </div>
        <SearchBox className="mt-3 md:hidden" />
      </div>
      <MegaMenu menu={menu} />
    </header>
  )
}
