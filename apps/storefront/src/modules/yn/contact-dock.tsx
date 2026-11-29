"use client"

import { useState } from "react"
import { MessageCircle, Phone, X } from "lucide-react"

import { shop } from "@/data/shop"
import { useCommerce } from "@/modules/yn/commerce-provider"
import { ScrollTop } from "@/modules/yn/scroll-top"

export function ContactDock() {
  const [open, setOpen] = useState(false)
  const { compare } = useCommerce()
  const lifted = compare.length > 0

  return (
    <div className={`fixed right-4 z-40 flex flex-col items-end gap-2 ${lifted ? "bottom-20" : "bottom-4"}`}>
      {open ? (
        <div className="animate-in fade-in slide-in-from-bottom-2 w-64 rounded-2xl border bg-card p-3 shadow-2xl duration-200">
          <p className="px-1 text-sm font-semibold">Liên hệ cửa hàng</p>
          <p className="px-1 pb-2 text-xs text-muted-foreground">{shop.hours}</p>
          <div className="space-y-1">
            <DockLink href={shop.zalo} label="Chat Zalo" icon={<ZaloIcon />} />
            <DockLink href={shop.messenger} label="Messenger" icon={<MessengerIcon />} />
            <DockLink href={shop.phoneTel} label={shop.phoneDisplay} icon={<PhoneBadge />} />
          </div>
        </div>
      ) : null}
      <ScrollTop />
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="flex items-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-lg transition hover:scale-105"
      >
        {open ? <X className="size-4" /> : <MessageCircle className="size-4" />}
        {open ? "Đóng" : "Chat"}
      </button>
    </div>
  )
}

function DockLink({
  href,
  label,
  icon,
}: {
  href: string
  label: string
  icon: React.ReactNode
}) {
  const external = href.startsWith("http")
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-sm hover:bg-muted"
    >
      {icon}
      {label}
    </a>
  )
}

function ZaloIcon() {
  return (
    <svg viewBox="0 0 32 32" className="size-7 shrink-0" aria-hidden>
      <rect width="32" height="32" rx="8" fill="#0068FF" />
      <text
        x="16"
        y="20.5"
        textAnchor="middle"
        fill="white"
        fontSize="10"
        fontWeight="700"
        fontFamily="Arial, sans-serif"
      >
        Zalo
      </text>
    </svg>
  )
}

function MessengerIcon() {
  return (
    <svg viewBox="0 0 32 32" className="size-7 shrink-0" aria-hidden>
      <defs>
        <linearGradient id="yn-messenger" x1="0" y1="32" x2="32" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#00C6FF" />
          <stop offset="0.45" stopColor="#0068FF" />
          <stop offset="1" stopColor="#C000FF" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="16" fill="url(#yn-messenger)" />
      <path
        fill="white"
        d="M16 7.2c-5.1 0-9 3.7-9 8.5 0 2.5 1.1 4.8 2.9 6.3l-.7 3.3 3.5-1.9c1 .3 2.1.5 3.3.5 5.1 0 9-3.7 9-8.5s-3.9-8.2-9-8.2zm1 11.6-2.3-2.4-4.4 2.4 4.9-5.2 2.4 2.4 4.3-2.4-4.9 5.2z"
      />
    </svg>
  )
}

function PhoneBadge() {
  return (
    <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-[#16a34a] text-white">
      <Phone className="size-4" />
    </span>
  )
}
