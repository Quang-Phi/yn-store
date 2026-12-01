import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

export function EmptyState({
  icon: Icon,
  title,
  text,
  action,
  compact = false,
}: {
  icon: LucideIcon
  title: string
  text?: string
  action?: ReactNode
  compact?: boolean
}) {
  return (
    <div
      className={`flex flex-col items-center rounded-3xl border border-dashed bg-card/60 text-center ${
        compact ? "px-4 py-8" : "px-6 py-14"
      }`}
    >
      <span
        className={`grid place-items-center rounded-2xl bg-primary/10 text-primary ${compact ? "size-11" : "size-14"}`}
      >
        <Icon className={compact ? "size-5" : "size-7"} strokeWidth={1.75} />
      </span>
      <p className={`font-semibold ${compact ? "mt-3 text-sm" : "mt-4 text-base"}`}>{title}</p>
      {text ? <p className="mt-1 max-w-sm text-sm leading-6 text-muted-foreground">{text}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}
