import type { Metadata } from "next"

import { readEmailSettings } from "@/lib/settings"
import { EmailForm } from "@/modules/yn/admin/email-form"
import { AdminHeader } from "@/modules/yn/admin-nav"

export const metadata: Metadata = { title: "Email" }
export const instant = false

export default async function EmailAdminPage() {
  const settings = await readEmailSettings()
  return (
    <div className="px-4 py-6 lg:px-8">
      <AdminHeader title="Email" text="Người gửi, hộp thư nhận đơn và máy chủ SMTP. Thư chỉ đi khi máy chủ đã nối." />
      <EmailForm initial={settings} />
    </div>
  )
}
