"use client"

import { useEffect, useRef, useState } from "react"
import { usePathname, useSearchParams } from "next/navigation"

const showAfter = 120
const giveUpAfter = 12000

export function RouteProgress() {
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const routeKey = `${pathname}?${search}`
  const [phase, setPhase] = useState<"idle" | "run" | "done">("idle")
  const phaseRef = useRef(phase)
  const seen = useRef(routeKey)
  const showTimer = useRef(0)
  const hideTimer = useRef(0)

  function go(next: "idle" | "run" | "done") {
    phaseRef.current = next
    setPhase(next)
  }

  useEffect(() => {
    if (seen.current === routeKey) return
    seen.current = routeKey
    window.clearTimeout(showTimer.current)
    if (phaseRef.current === "run") go("done")
  }, [routeKey])

  useEffect(() => {
    if (phase !== "done") return
    hideTimer.current = window.setTimeout(() => go("idle"), 340)
    return () => window.clearTimeout(hideTimer.current)
  }, [phase])

  useEffect(() => {
    function arm() {
      if (phaseRef.current === "run") return
      window.clearTimeout(showTimer.current)
      showTimer.current = window.setTimeout(() => {
        go("run")
        showTimer.current = window.setTimeout(() => {
          if (phaseRef.current === "run") go("done")
        }, giveUpAfter)
      }, showAfter)
    }

    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const target = event.target
      if (!(target instanceof Element)) return
      const anchor = target.closest("a")
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return
      const href = anchor.getAttribute("href")
      if (!href || href.startsWith("#")) return
      let url: URL
      try {
        url = new URL(anchor.href, window.location.href)
      } catch {
        return
      }
      if (url.origin !== window.location.origin) return
      if (url.pathname === window.location.pathname && url.search === window.location.search) return
      arm()
    }

    function isPageFetch(input: RequestInfo | URL, init?: RequestInit) {
      const headers = new Headers(init?.headers ?? (input instanceof Request ? input.headers : undefined))
      if (headers.get("rsc") !== "1") return false
      if (headers.get("next-router-prefetch")) return false
      if (headers.get("next-router-segment-prefetch")) return false
      if (headers.get("next-hmr-refresh") === "1") return false
      if (headers.get("next-action")) return false
      return true
    }

    const original = window.fetch.bind(window)
    window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
      if (isPageFetch(input, init)) arm()
      return original(input, init)
    }

    document.addEventListener("click", onClick, true)
    window.addEventListener("popstate", arm)
    return () => {
      window.clearTimeout(showTimer.current)
      document.removeEventListener("click", onClick, true)
      window.removeEventListener("popstate", arm)
      window.fetch = original
    }
  }, [])

  if (phase === "idle") return null

  return (
    <div
      role="progressbar"
      aria-label="Đang mở trang"
      className={`route-progress pointer-events-none absolute inset-x-0 bottom-0 z-50 h-0.5 origin-left bg-primary ${
        phase === "done" ? "route-progress-done" : ""
      }`}
    />
  )
}
