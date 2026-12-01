import { Suspense } from "react"
import Link from "next/link"

import type { MenuNode } from "@/data/menu"
import { shop } from "@/data/shop"
import { AccountActions } from "@/modules/yn/account-actions"
import { CartButton } from "@/modules/yn/cart-button"
import { ThemeToggle } from "@/modules/yn/theme-toggle"
import { MegaMenu } from "@/modules/yn/mega-menu"
import { MobileNav } from "@/modules/yn/mobile-nav"
import { HeaderOffset } from "@/modules/yn/header-offset"
import { RouteProgress } from "@/modules/yn/route-progress"
import { SearchBox } from "@/modules/yn/search-box"

export function SiteHeader({ menu }: { menu: MenuNode[] }) {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
      <HeaderOffset />
      <div className="hidden bg-primary text-primary-foreground lg:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 text-sm">
          <Link href="/pages/chinh-sach-bao-hanh-doi-tra" className="hover:underline">
            Chính sách bảo hành và đổi trả
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/pc-builder" className="font-medium hover:underline">
              Xây dựng cấu hình PC
            </Link>
            <Link href="/tra-cuu-don" className="hover:underline">
              Tra cứu đơn hàng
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
            <ThemeToggle />
            <CartButton />
            <AccountActions className="hidden items-center gap-2 sm:flex" />
          </div>
        </div>
        <SearchBox className="mt-3 md:hidden" />
      </div>
      <MegaMenu menu={menu} />
      <Suspense fallback={null}>
        <RouteProgress />
      </Suspense>
    </header>
  )
}
