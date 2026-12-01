"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import type { MenuNode } from "@/data/menu"

export function MegaMenu({ menu }: { menu: MenuNode[] }) {
  const pathname = usePathname()
  const seenPath = useRef(pathname)
  const [openId, setOpenId] = useState<string | null>(null)
  const [suppress, setSuppress] = useState(false)

  useEffect(() => {
    if (seenPath.current === pathname) return
    seenPath.current = pathname
    setOpenId(null)
    setSuppress(true)
  }, [pathname])

  function close() {
    setOpenId(null)
    setSuppress(true)
  }

  return (
    <nav
      className="relative hidden border-b lg:block"
      onMouseLeave={() => {
        setOpenId(null)
        setSuppress(false)
      }}
    >
      <ul className="mx-auto flex max-w-7xl px-4">
        {menu.map((item) => {
          const id = item.id ?? item.label
          const open = openId === id && !suppress
          return (
            <li
              key={id}
              className="static"
              onMouseEnter={() => {
                if (!suppress) setOpenId(id)
              }}
            >
              <span className={`block cursor-pointer px-3 py-3 text-sm font-medium ${open ? "text-primary" : ""}`}>
                {item.label}
              </span>
              <div
                className={`absolute inset-x-0 top-full z-40 border-b bg-background shadow-2xl ${
                  open
                    ? "pointer-events-auto visible opacity-100 transition duration-200"
                    : "pointer-events-none invisible opacity-0 transition-none"
                }`}
                onClick={close}
              >
                <div className="mx-auto max-w-7xl px-6 py-5">
                  <Link href={item.href} className="text-sm font-medium text-primary hover:underline">
                    Xem tất cả {item.label}
                  </Link>
                  <div className="mt-4 grid grid-cols-4 gap-6">
                    {item.children?.map((column) => (
                      <div key={column.id ?? column.href + column.label}>
                        <Link href={column.href} className="text-sm font-semibold hover:text-primary">
                          {column.label}
                        </Link>
                        <ul className="mt-2 space-y-1">
                          {column.children?.map((leaf) => (
                            <li key={leaf.id ?? leaf.href + leaf.label}>
                              <Link href={leaf.href} className="text-sm text-muted-foreground hover:text-foreground">
                                {leaf.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
