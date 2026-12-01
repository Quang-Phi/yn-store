"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { FileText, GalleryHorizontal, House, Images, KeyRound, Layers, LayoutDashboard, Mail, Menu, MessageSquare, Package, Palette, ShoppingBag, Store, TicketPercent, Warehouse } from "lucide-react"

import { StaffLogout } from "@/modules/yn/admin/staff-gate"

const groups = [
  {
    label: "Vận hành",
    items: [
      { href: "/admin", label: "Bảng điều khiển", icon: LayoutDashboard },
      { href: "/admin/don-hang", label: "Đơn hàng", icon: ShoppingBag },
    ],
  },
  {
    label: "Hàng hóa",
    items: [
      { href: "/admin/hang-hoa", label: "Sản phẩm", icon: Package },
      { href: "/admin/loai-hang", label: "Loại hàng", icon: Layers },
      { href: "/admin/ton-kho", label: "Tồn kho", icon: Warehouse, attention: true },
      { href: "/admin/hinh-anh", label: "Hình ảnh", icon: Images },
    ],
  },
  {
    label: "Nội dung",
    items: [
      { href: "/admin/trang-chu", label: "Trang chủ", icon: House },
      { href: "/admin/banner", label: "Banner", icon: GalleryHorizontal },
      { href: "/admin/menu", label: "Menu", icon: Menu },
      { href: "/admin/noi-dung", label: "Trang và tin", icon: FileText },
      { href: "/admin/danh-gia", label: "Đánh giá", icon: MessageSquare },
      { href: "/admin/khuyen-mai", label: "Khuyến mãi", icon: TicketPercent },
    ],
  },
  {
    label: "Hệ thống",
    items: [
      { href: "/admin/giao-dien", label: "Giao diện", icon: Palette },
      { href: "/admin/cua-hang", label: "Cửa hàng", icon: Store },
      { href: "/admin/email", label: "Email", icon: Mail },
      { href: "/admin/mat-khau", label: "Mật khẩu", icon: KeyRound },
    ],
  },
]

export function AdminNav({ attention }: { attention: number }) {
  return (
    <>
      <div className="border-b bg-card print:hidden lg:hidden">
        <details className="px-4 py-3">
          <summary className="cursor-pointer text-sm font-semibold">Mục quản trị</summary>
          <div className="mt-3">
            <NavLinks attention={attention} />
          </div>
        </details>
      </div>
      <aside className="sticky top-0 hidden h-svh w-60 shrink-0 flex-col border-r bg-card print:hidden lg:flex">
        <div className="border-b px-4 py-4">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Quản trị</p>
          <p className="font-semibold">YN Store</p>
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-4">
          <NavLinks attention={attention} />
        </div>
        <div className="border-t px-4 py-3">
          <Link href="/" className="text-sm font-medium text-primary hover:underline">
            Xem cửa hàng
          </Link>
          <div className="mt-2">
            <StaffLogout />
          </div>
        </div>
      </aside>
    </>
  )
}

function NavLinks({ attention }: { attention: number }) {
  const pathname = usePathname()
  return (
    <div className="space-y-5">
      {groups.map((group) => (
        <div key={group.label}>
          <p className="px-2 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">{group.label}</p>
          <div className="mt-1 space-y-0.5">
            {group.items.map((item) => {
              const active = item.href === "/admin" ? pathname === "/admin" : pathname === item.href || pathname.startsWith(`${item.href}/`)
              const Icon = item.icon
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm ${
                    active ? "bg-primary font-medium text-primary-foreground" : "hover:bg-muted"
                  }`}
                >
                  <Icon className="size-4 shrink-0" />
                  <span className="min-w-0 flex-1">{item.label}</span>
                  {item.attention && attention > 0 ? (
                    <span className={`rounded-full px-1.5 text-[11px] font-semibold ${active ? "bg-white/20" : "bg-primary/15 text-primary"}`}>
                      {attention}
                    </span>
                  ) : null}
                </Link>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

export function AdminHeader({ title, text, children, back }: { title: string; text?: string; children?: ReactNode; back?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        {back ? <div className="mb-1">{back}</div> : null}
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        {text ? <p className="mt-1 max-w-3xl text-sm leading-6 text-muted-foreground">{text}</p> : null}
      </div>
      {children}
    </div>
  )
}
