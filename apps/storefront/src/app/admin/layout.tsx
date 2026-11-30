import { AdminNav } from "@/modules/yn/admin-nav"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col bg-background">
      <AdminNav />
      <div className="flex-1">{children}</div>
    </div>
  )
}
