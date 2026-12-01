"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Search } from "lucide-react"

import { Input } from "@/components/ui/input"
import { formatVnd } from "@/lib/money"

type Hit = { handle: string; name: string; price: number | null; image: string; category: string }

const phrases = [
  "RTX 5060",
  "Ryzen 5 7500F",
  "Màn hình 27 inch",
  "PC gaming",
  "SSD 1TB",
  "Mainboard B650",
]

export function SearchBox({ className }: { className?: string }) {
  const pathname = usePathname()
  const focusedRef = useRef(false)
  const [value, setValue] = useState("")
  const [focused, setFocused] = useState(false)
  const [ghost, setGhost] = useState(phrases[0] ?? "")
  const [hits, setHits] = useState<Hit[]>([])
  const [open, setOpen] = useState(false)
  const ready = value.trim().length > 0

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    const query = value.trim()
    if (query.length < 2) {
      setHits([])
      return
    }
    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(query)}`, { signal: controller.signal })
        .then((response) => response.json())
        .then((data: { items?: Hit[] }) => {
          setHits(Array.isArray(data.items) ? data.items : [])
          if (focusedRef.current) setOpen(true)
        })
        .catch(() => undefined)
    }, 180)
    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [value])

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

  function close() {
    focusedRef.current = false
    setFocused(false)
    setOpen(false)
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    if (!ready) event.preventDefault()
    else close()
  }

  const placeholder = focused || value ? "Tìm tên hoặc mã sản phẩm" : ghost || "Tìm tên hoặc mã sản phẩm"

  return (
    <form action="/products" onSubmit={onSubmit} className={`relative min-w-0 ${className ?? ""}`}>
      <Input
        name="search"
        value={value}
        placeholder={placeholder}
        aria-label="Tìm sản phẩm"
        onChange={(event) => setValue(event.target.value)}
        onFocus={() => {
          focusedRef.current = true
          setFocused(true)
          if (hits.length > 0) setOpen(true)
        }}
        onBlur={() => close()}
        onKeyDown={(event) => {
          if (event.key === "Escape") close()
        }}
        autoComplete="off"
        className="h-10 w-full rounded-full bg-card pr-11 pl-4"
      />
      <button
        type="submit"
        aria-label="Tìm kiếm"
        disabled={!ready}
        className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted-foreground disabled:cursor-default enabled:text-primary enabled:hover:bg-primary/10"
      >
        <Search className="size-4" />
      </button>
      {open && value.trim().length >= 2 ? (
        <div className="absolute top-[calc(100%+8px)] right-0 z-40 w-full min-w-72 overflow-hidden rounded-2xl border bg-card shadow-lg">
          {hits.length === 0 ? (
            <p className="px-3 py-3 text-sm text-muted-foreground">Không thấy sản phẩm khớp.</p>
          ) : (
            <ul>
              {hits.map((hit) => (
                <li key={hit.handle}>
                  <Link
                    href={`/products/${hit.handle}`}
                    className="flex items-center gap-3 px-3 py-2 hover:bg-muted"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={close}
                  >
                    <span className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-[#efeae3]">
                      <Image src={hit.image} alt="" fill sizes="40px" className="object-cover" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-1 text-sm font-medium">{hit.name}</span>
                      <span className="block text-xs text-muted-foreground">{hit.category}</span>
                    </span>
                    <span className="text-sm font-medium text-primary">{hit.price == null ? "Liên hệ" : formatVnd(hit.price)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Link
            href={`/products?search=${encodeURIComponent(value.trim())}`}
            className="block border-t px-3 py-2 text-sm text-primary hover:underline"
            onMouseDown={(event) => event.preventDefault()}
            onClick={close}
          >
            Xem tất cả kết quả
          </Link>
        </div>
      ) : null}
    </form>
  )
}
