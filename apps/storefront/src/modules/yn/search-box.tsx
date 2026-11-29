"use client"

import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const phrases = [
  "RTX 5060",
  "Ryzen 5 7500F",
  "Màn hình 27 inch",
  "PC gaming",
  "SSD 1TB",
  "Mainboard B650",
]

export function SearchBox({ className }: { className?: string }) {
  const [value, setValue] = useState("")
  const [focused, setFocused] = useState(false)
  const [ghost, setGhost] = useState(phrases[0] ?? "")

  useEffect(() => {
    if (focused || value) return
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (media.matches) return

    let phraseIndex = 0
    let charIndex = 0
    let deleting = false
    let timer = 0

    const tick = () => {
      const phrase = phrases[phraseIndex] ?? ""
      if (!deleting) {
        charIndex += 1
        setGhost(phrase.slice(0, charIndex))
        if (charIndex >= phrase.length) {
          deleting = true
          timer = window.setTimeout(tick, 1100)
          return
        }
      } else {
        charIndex -= 1
        setGhost(phrase.slice(0, charIndex))
        if (charIndex <= 0) {
          deleting = false
          phraseIndex = (phraseIndex + 1) % phrases.length
        }
      }
      timer = window.setTimeout(tick, deleting ? 40 : 90)
    }

    timer = window.setTimeout(tick, 400)
    return () => window.clearTimeout(timer)
  }, [focused, value])

  const placeholder = focused || value ? "Tìm tên hoặc mã sản phẩm" : ghost || "Tìm tên hoặc mã sản phẩm"

  return (
    <form action="/products" className={`flex min-w-0 gap-2 ${className ?? ""}`}>
      <Input
        name="search"
        value={value}
        placeholder={placeholder}
        aria-label="Tìm sản phẩm"
        onChange={(event) => setValue(event.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className="h-10 min-w-0 flex-1 rounded-full bg-card px-4"
      />
      <Button type="submit" className="h-10 rounded-full px-4">
        Tìm kiếm
      </Button>
    </form>
  )
}
