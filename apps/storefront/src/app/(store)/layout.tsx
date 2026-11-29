import { SiteFooter } from "@/modules/yn/site-footer"
import { SiteHeader } from "@/modules/yn/site-header"

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </>
  )
}
