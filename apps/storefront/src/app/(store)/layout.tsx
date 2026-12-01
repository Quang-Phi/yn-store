import { getNavigation } from "@/lib/navigation"
import { visibleMenu } from "@/lib/menu-tree"
import { AuthProvider } from "@/modules/yn/auth-provider"
import { CommerceProvider } from "@/modules/yn/commerce-provider"
import { CartDrawer } from "@/modules/yn/cart-drawer"
import { CompareDock } from "@/modules/yn/compare-view"
import { ContactDock } from "@/modules/yn/contact-dock"
import { SiteFooter } from "@/modules/yn/site-footer"
import { SiteHeader } from "@/modules/yn/site-header"

export const instant = false

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const menu = visibleMenu(await getNavigation())

  return (
    <AuthProvider>
      <link rel="preload" as="image" href="/media/setup.jpg" fetchPriority="high" />
      <CommerceProvider>
        <SiteHeader menu={menu} />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <CartDrawer />
        <CompareDock />
        <ContactDock />
      </CommerceProvider>
    </AuthProvider>
  )
}
