"use client"

import { useEffect } from "react"

const gap = 12

export function HeaderOffset() {
  useEffect(() => {
    const header = document.querySelector("header")
    if (!header) return
    const apply = () => {
      const height = Math.ceil(header.getBoundingClientRect().height) + gap
      document.documentElement.style.setProperty("--site-header", `${height}px`)
    }
    apply()
    const observer = new ResizeObserver(apply)
    observer.observe(header)
    return () => observer.disconnect()
  }, [])
  return null
}
