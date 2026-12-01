import type { Metadata } from "next"

import { listMedia } from "@/lib/catalog-store"
import { readHomeContent } from "@/lib/home-store"
import { HomeForm } from "@/modules/yn/admin/home-form"
import { categoryOptions } from "@/modules/yn/admin/model"
import { AdminHeader } from "@/modules/yn/admin-nav"

export const metadata: Metadata = { title: "Trang chủ" }
export const instant = false

export default async function HomeAdminPage() {
  const [content, media] = await Promise.all([readHomeContent(), listMedia()])
  return (
    <div className="px-4 py-6 lg:px-8">
      <AdminHeader
        title="Trang chủ"
        text="Thẻ giới thiệu, dòng dịch vụ, danh mục nổi bật và các khối sản phẩm. Banner sửa ở mục Banner."
      />
      <HomeForm initial={content} media={media} categories={categoryOptions()} />
    </div>
  )
}
