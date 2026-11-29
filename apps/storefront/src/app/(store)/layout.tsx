import { getNavigation } from "@/lib/navigation"
import { visibleMenu } from "@/lib/menu-tree"
import { AuthProvider } from "@/modules/yn/auth-provider"
import { ContactDock } from "@/modules/yn/contact-dock"
import { SiteFooter } from "@/modules/yn/site-footer"
import { SiteHeader } from "@/modules/yn/site-header"

export const instant = false

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const menu = visibleMenu(await getNavigation())

  return (
    <AuthProvider>
      <SiteHeader menu={menu} />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <ContactDock />
    </AuthProvider>
  )
}
