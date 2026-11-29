"use client"

import { useState } from "react"
import Link from "next/link"
import { Menu } from "lucide-react"

import { mainMenu } from "@/data/menu"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

export function MobileNav() {
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button variant="outline" size="icon" className="lg:hidden" aria-label="Mở menu" />
        }
      >
        <Menu />
      </SheetTrigger>
      <SheetContent side="left" className="w-80 overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Danh mục</SheetTitle>
        </SheetHeader>
        <div className="flex flex-col gap-4 px-4 pb-6">
          <NavLink href="/pc-builder" onNavigate={() => setOpen(false)} className="text-sm font-medium text-primary">
            Xây dựng cấu hình PC
          </NavLink>
          <div className="flex gap-3 text-sm">
            <NavLink href="/accounts/login" onNavigate={() => setOpen(false)} className="font-medium text-primary">
              Đăng nhập
            </NavLink>
            <NavLink href="/accounts/register" onNavigate={() => setOpen(false)} className="text-muted-foreground">
              Đăng ký
            </NavLink>
          </div>
          {mainMenu.map((item) => (
            <details key={item.label} className="border-b pb-3">
              <summary className="cursor-pointer text-sm font-semibold">{item.label}</summary>
              <div className="mt-2 space-y-2 pl-2">
                <NavLink href={item.href} onNavigate={() => setOpen(false)} className="block text-sm text-primary">
                  Xem tất cả
                </NavLink>
                {item.children?.map((column) => (
                  <div key={column.href + column.label}>
                    <NavLink
                      href={column.href}
                      onNavigate={() => setOpen(false)}
                      className="block text-sm font-medium"
                    >
                      {column.label}
                    </NavLink>
                    <ul className="mt-1 space-y-1 pl-2">
                      {column.children?.map((leaf) => (
                        <li key={leaf.href}>
                          <NavLink
                            href={leaf.href}
                            onNavigate={() => setOpen(false)}
                            className="text-sm text-muted-foreground"
                          >
                            {leaf.label}
                          </NavLink>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </details>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  )
}

function NavLink({
  href,
  className,
  onNavigate,
  children,
}: {
  href: string
  className?: string
  onNavigate: () => void
  children: React.ReactNode
}) {
  return (
    <Link href={href} className={className} onClick={onNavigate}>
      {children}
    </Link>
  )
}
