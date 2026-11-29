import Link from "next/link"
import { ShoppingCart } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { MegaMenu } from "@/modules/yn/mega-menu"
import { MobileNav } from "@/modules/yn/mobile-nav"

function SearchForm({ className }: { className?: string }) {
  return (
    <form action="/products" className={`flex min-w-0 gap-2 ${className ?? ""}`}>
      <Input
        name="search"
        placeholder="Tìm tên hoặc mã sản phẩm"
        aria-label="Tìm sản phẩm"
        className="min-w-0 flex-1"
      />
      <Button type="submit">Tìm kiếm</Button>
    </form>
  )
}

export function SiteHeader() {
  return (
    <header className="border-b bg-background">
      <div className="hidden bg-primary text-primary-foreground lg:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2 text-sm">
          <Link href="/pages/chinh-sach-bao-hanh-doi-tra" className="hover:underline">
            Chính sách bảo hành và đổi trả
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/pc-builder" className="font-medium hover:underline">
              Xây dựng cấu hình PC
            </Link>
            <a href="tel:0901437001">0901 437 001</a>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-4 py-3">
        <div className="flex items-center gap-3">
          <MobileNav />
          <Link href="/" className="text-lg font-semibold tracking-tight">
            YN Store
          </Link>
          <SearchForm className="ml-auto hidden min-w-0 flex-1 md:flex md:max-w-xl" />
          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <Button
              nativeButton={false}
              variant="outline"
              size="icon"
              render={<Link href="/cart" aria-label="Giỏ hàng" />}
            >
              <ShoppingCart />
            </Button>
            <div className="hidden items-center gap-2 sm:flex">
              <Button nativeButton={false} variant="ghost" render={<Link href="/accounts/login" />}>
                Đăng nhập
              </Button>
              <Button
                nativeButton={false}
                variant="outline"
                render={<Link href="/accounts/register" />}
              >
                Đăng ký
              </Button>
            </div>
          </div>
        </div>
        <SearchForm className="mt-3 md:hidden" />
      </div>
      <MegaMenu />
    </header>
  )
}
