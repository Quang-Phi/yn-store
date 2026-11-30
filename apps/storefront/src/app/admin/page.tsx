import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = { title: "Quản trị" }

const tools = [
  {
    href: "/admin/menu",
    title: "Menu",
    text: "Sửa các cấp trên thanh danh mục: mục ngang, cột khi mở ra, và từng dòng bên trong.",
  },
  {
    href: "/admin/giao-dien",
    title: "Giao diện",
    text: "Đổi màu chính và nền sáng hoặc tối mặc định cho cả cửa hàng.",
  },
]

export default function AdminHomePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Quản trị cửa hàng</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Menu và giao diện nằm ở khu này. Chân trang cửa hàng chỉ còn thông tin cho khách.
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {tools.map((tool) => (
          <Link
            key={tool.href}
            href={tool.href}
            className="rounded-2xl border bg-card p-5 transition hover:border-primary/40"
          >
            <p className="font-semibold">{tool.title}</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{tool.text}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
