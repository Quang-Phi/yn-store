import type { Metadata } from "next"

import { readContent } from "@/lib/content-store"
import { ContentDesk } from "@/modules/yn/admin/content-desk"
import { AdminHeader } from "@/modules/yn/admin-nav"

export const metadata: Metadata = { title: "Trang và tin" }
export const instant = false

export default async function ContentAdminPage() {
  const content = await readContent()
  return (
    <div className="px-4 py-6 lg:px-8">
      <AdminHeader
        title="Trang và tin"
        text="Chính sách, giới thiệu và tin tức đang hiện trên cửa hàng. Chọn cột chân trang cho từng trang. Trang ẩn vẫn mở được bằng đường dẫn. Lưu xong khách thấy ngay."
      />
      <ContentDesk initial={content} />
    </div>
  )
}
