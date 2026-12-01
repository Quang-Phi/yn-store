import Link from "next/link"

const steps = [
  { href: "/cart", label: "Giỏ hàng" },
  { href: "/checkout", label: "Thông tin" },
  { href: "/checkout/xac-nhan", label: "Xác nhận" },
  { href: "/tra-cuu-don", label: "Theo dõi" },
]

export function CheckoutSteps({ current }: { current: 0 | 1 | 2 | 3 }) {
  return (
    <ol className="mt-4 flex flex-wrap gap-2 text-sm">
      {steps.map((step, index) => {
        const active = index === current
        const done = index < current
        const className = active
          ? "bg-primary text-primary-foreground"
          : done
            ? "bg-primary/10 text-primary"
            : "bg-muted text-muted-foreground"
        return (
          <li key={step.href}>
            {done ? (
              <Link href={step.href} className={`inline-flex rounded-full px-3 py-1 ${className}`}>
                {index + 1}. {step.label}
              </Link>
            ) : (
              <span className={`inline-flex rounded-full px-3 py-1 ${className}`}>
                {index + 1}. {step.label}
              </span>
            )}
          </li>
        )
      })}
    </ol>
  )
}
