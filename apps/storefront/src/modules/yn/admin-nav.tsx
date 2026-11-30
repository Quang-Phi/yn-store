"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

const links = [
  { href: "/admin", label: "Tổng quan" },
  { href: "/admin/menu", label: "Menu" },
  { href: "/admin/giao-dien", label: "Giao diện" },
]

export function AdminNav() {
  const pathname = usePathname()

  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <div>
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Quản trị</p>
          <p className="font-semibold">YN Store</p>
        </div>
        <Link href="/" className="text-sm font-medium text-primary hover:underline">
          Xem cửa hàng
        </Link>
      </div>
      <nav className="mx-auto flex max-w-6xl gap-1 px-4 pb-3">
        {links.map((link) => {
          const active = link.href === "/admin" ? pathname === "/admin" : pathname.startsWith(link.href)
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`rounded-full px-3 py-1.5 text-sm font-medium ${
                active ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"
              }`}
            >
              {link.label}
            </Link>
          )
        })}
      </nav>
    </header>
  )
}
