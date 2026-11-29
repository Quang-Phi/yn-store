"use client"

import { useEffect, useSyncExternalStore } from "react"

import { findProduct } from "@/lib/catalog"
import { ProductGrid } from "@/modules/yn/product-card"

const key = "ynstore.seen"
const emptySeen: string[] = []
let cache: string[] = emptySeen
let raw: string | null = null
const listeners = new Set<() => void>()

function read() {
  if (typeof window === "undefined") return emptySeen
  const next = localStorage.getItem(key)
  if (next === raw) return cache
  raw = next
  try {
    const parsed = next ? JSON.parse(next) : []
    const handles = Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string").slice(0, 12) : []
    cache = handles.length > 0 ? handles : emptySeen
  } catch {
    cache = emptySeen
  }
  return cache
}

function write(handles: string[]) {
  raw = JSON.stringify(handles)
  cache = handles
  localStorage.setItem(key, raw)
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function RecentlyViewed({ current }: { current: string }) {
  const seen = useSyncExternalStore(subscribe, read, () => emptySeen)

  useEffect(() => {
    const next = [current, ...read().filter((handle) => handle !== current)].slice(0, 12)
    if (next.join("|") !== read().join("|")) write(next)
  }, [current])

  const products = seen.flatMap((handle) => {
    if (handle === current) return []
    const product = findProduct(handle)
    return product ? [product] : []
  }).slice(0, 4)

  if (products.length === 0) return null

  return (
    <section className="mt-12">
      <h2 className="text-xl font-semibold tracking-tight">Sản phẩm đã xem</h2>
      <p className="mt-1 text-sm text-muted-foreground">Danh sách lưu trên trình duyệt này.</p>
      <div className="mt-4">
        <ProductGrid products={products} />
      </div>
    </section>
  )
}
