import type { Metadata } from "next"

import { StaffPasswordForm } from "@/modules/yn/admin/staff-gate"
import { AdminHeader } from "@/modules/yn/admin-nav"

export const metadata: Metadata = { title: "Mật khẩu quản trị" }
export const instant = false

export default function StaffPasswordPage() {
  return (
    <div className="px-4 py-6 lg:px-8">
      <AdminHeader title="Mật khẩu quản trị" text="Đổi mật khẩu cửa hàng dùng để vào khu này. Các phiên đang mở sẽ phải nhập lại." />
      <StaffPasswordForm />
    </div>
  )
}
