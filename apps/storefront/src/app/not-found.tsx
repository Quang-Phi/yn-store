import Link from "next/link"

import { SiteFooter } from "@/modules/yn/site-footer"
import { SiteHeader } from "@/modules/yn/site-header"

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-xl flex-1 px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold">Không tìm thấy trang</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Đường dẫn không có trong cửa hàng.
        </p>
        <Link href="/" className="mt-4 inline-block text-sm font-medium text-primary">
          Về trang chủ
        </Link>
      </main>
      <SiteFooter />
    </>
  )
}
