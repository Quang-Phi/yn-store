"use client"

import { useEffect, useState } from "react"
import { ArrowUp } from "lucide-react"

export function ScrollTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 480)
    const frame = window.requestAnimationFrame(onScroll)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
    }
  }, [])

  if (!visible) return null

  return (
    <button
      type="button"
      aria-label="Lên đầu trang"
      onClick={() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" })
      }}
      className="grid size-11 place-items-center rounded-full bg-primary text-primary-foreground shadow-[0_10px_24px_-8px_rgba(140,30,30,0.85)] ring-2 ring-white/80 transition hover:-translate-y-0.5"
    >
      <ArrowUp className="size-4" />
    </button>
  )
}
