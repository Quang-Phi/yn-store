import Link from "next/link"

export const instant = false

import { getNavigation } from "@/lib/navigation"
import { visibleMenu } from "@/lib/menu-tree"
import { AuthProvider } from "@/modules/yn/auth-provider"
import { CommerceProvider } from "@/modules/yn/commerce-provider"
import { ContactDock } from "@/modules/yn/contact-dock"
import { SiteFooter } from "@/modules/yn/site-footer"
import { SiteHeader } from "@/modules/yn/site-header"

export default async function NotFound() {
  const menu = visibleMenu(await getNavigation())

  return (
    <AuthProvider>
      <CommerceProvider>
        <SiteHeader menu={menu} />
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
        <ContactDock />
      </CommerceProvider>
    </AuthProvider>
  )
}
