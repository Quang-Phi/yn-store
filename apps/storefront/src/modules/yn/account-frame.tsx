import Link from "next/link"

const links = [
  { href: "/accounts", id: "home", label: "Tổng quan" },
  { href: "/accounts/orders", id: "orders", label: "Đơn hàng" },
  { href: "/accounts/change-password", id: "password", label: "Đổi mật khẩu" },
] as const

export function AccountFrame({
  title,
  current,
  children,
}: {
  title: string
  current: (typeof links)[number]["id"]
  children: React.ReactNode
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <nav className="mt-4 flex gap-2 overflow-x-auto">
        {links.map((link) => (
          <Link
            key={link.id}
            href={link.href}
            className={`rounded-full px-3 py-1.5 text-sm ${link.id === current ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}
          >
            {link.label}
          </Link>
        ))}
      </nav>
      <div className="mt-6">{children}</div>
    </div>
  )
}
