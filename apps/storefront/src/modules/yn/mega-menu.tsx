import Link from "next/link"

import type { MenuNode } from "@/data/menu"

export function MegaMenu({ menu }: { menu: MenuNode[] }) {
  return (
    <nav className="relative hidden border-b lg:block">
      <ul className="mx-auto flex max-w-7xl px-4">
        {menu.map((item) => (
          <li key={item.id ?? item.label} className="group static">
            <span className="block cursor-default px-3 py-3 text-sm font-medium group-hover:text-primary">
              {item.label}
            </span>
            <div className="invisible absolute inset-x-0 top-full z-40 border-b bg-background opacity-0 shadow-2xl transition duration-150 group-hover:visible group-hover:opacity-100">
              <div className="mx-auto max-w-7xl px-6 py-5">
                <Link
                  href={item.href}
                  className="text-sm font-medium text-primary hover:underline"
                >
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
                            <Link
                              href={leaf.href}
                              className="text-sm text-muted-foreground hover:text-foreground"
                            >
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
        ))}
      </ul>
    </nav>
  )
}
