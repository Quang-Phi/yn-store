"use client"

import { createContext, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from "react"

import { findProduct } from "@/lib/catalog"
import { canPurchase } from "@/lib/stock"
import { buildSlots } from "@/lib/build"
import { productFamilyOf } from "@/lib/product-attrs"

export type CartLine = { handle: string; qty: number; selected: boolean }

export type OrderLine = {
  handle: string
  name: string
  price: number
  qty: number
  image: string
}

export type StoredOrder = {
  code: string
  createdAt: string
  name: string
  phone: string
  email: string
  city: string
  address: string
  note: string
  payment: "cod" | "transfer"
  lines: OrderLine[]
  total: number
}

export type OrderInput = Omit<StoredOrder, "code" | "createdAt" | "lines" | "total" | "phone"> & {
  phone: string
}

type CommerceValue = {
  ready: boolean
  lines: CartLine[]
  count: number
  add: (handle: string, qty?: number) => void
  setQty: (handle: string, qty: number) => void
  setSelected: (handle: string, selected: boolean) => void
  setAllSelected: (selected: boolean) => void
  remove: (handle: string) => void
  compare: string[]
  notice: string
  toggleCompare: (handle: string) => void
  clearCompare: () => void
  build: Record<string, string | null>
  setPart: (slot: string, handle: string | null) => void
  clearBuild: () => void
  orders: StoredOrder[]
  placeOrder: (input: OrderInput) => StoredOrder | null
  findOrder: (code: string, phone: string) => StoredOrder | undefined
}

const CommerceContext = createContext<CommerceValue | null>(null)
const keys = { cart: "ynstore.cart", compare: "ynstore.compare", build: "ynstore.build", orders: "ynstore.orders" }
const emptyLines: CartLine[] = []
const emptyCompare: string[] = []
const emptyOrders: StoredOrder[] = []

export function CommerceProvider({ children }: { children: ReactNode }) {
  const ready = useSyncExternalStore(subscribeNoop, () => true, () => false)
  const lines = useSyncExternalStore(cartStore.subscribe, cartStore.get, () => emptyLines)
  const compare = useSyncExternalStore(compareStore.subscribe, compareStore.get, () => emptyCompare)
  const build = useSyncExternalStore(buildStore.subscribe, buildStore.get, () => emptyBuildState)
  const orders = useSyncExternalStore(orderStore.subscribe, orderStore.get, () => emptyOrders)
  const [notice, setNotice] = useState("")

  const value = useMemo<CommerceValue>(() => {
    const count = lines.reduce((sum, line) => sum + line.qty, 0)
    return {
      ready,
      lines,
      count,
      add: (handle, qty = 1) => {
        if (!canBuy(handle) || qty < 1) return
        cartStore.set(
          updateLine(cartStore.get(), handle, (current) => Math.min(99, (current ?? 0) + qty)),
        )
      },
      setQty: (handle, qty) => {
        if (!canBuy(handle)) return
        cartStore.set(updateLine(cartStore.get(), handle, () => Math.min(99, qty)))
      },
      setSelected: (handle, selected) => {
        cartStore.set(cartStore.get().map((line) => (line.handle === handle ? { ...line, selected } : line)))
      },
      setAllSelected: (selected) => {
        cartStore.set(cartStore.get().map((line) => ({ ...line, selected })))
      },
      remove: (handle) => cartStore.set(cartStore.get().filter((line) => line.handle !== handle)),
      compare,
      notice,
      toggleCompare: (handle) => {
        const product = findProduct(handle)
        if (!product) return
        const current = compareStore.get()
        if (current.includes(handle)) {
          compareStore.set(current.filter((item) => item !== handle))
          return
        }
        if (current.length >= 3) {
          setNotice("Chỉ so sánh tối đa 3 sản phẩm.")
          window.setTimeout(() => setNotice(""), 3200)
          return
        }
        const first = findProduct(current[0] ?? "")
        if (first && productFamilyOf(first) !== productFamilyOf(product)) {
          setNotice("Chỉ so sánh các sản phẩm cùng loại.")
          window.setTimeout(() => setNotice(""), 3200)
          return
        }
        setNotice("")
        compareStore.set([...current, handle])
      },
      clearCompare: () => compareStore.set([]),
      build,
      setPart: (slot, handle) => buildStore.set({ ...buildStore.get(), [slot]: handle }),
      clearBuild: () => buildStore.set(emptyBuild()),
      orders,
      placeOrder: (input) => {
        const all = cartStore.get()
        const snapshot = all.flatMap((line) => {
          if (!line.selected) return []
          const product = findProduct(line.handle)
          if (!product || product.price == null) return []
          return [{ handle: product.handle, name: product.name, price: product.price, qty: line.qty, image: product.image }]
        })
        if (snapshot.length === 0) return null
        const order: StoredOrder = {
          ...input,
          phone: input.phone.replace(/\D/g, ""),
          code: orderCode(),
          createdAt: new Date().toISOString(),
          lines: snapshot,
          total: snapshot.reduce((sum, line) => sum + line.price * line.qty, 0),
        }
        orderStore.set([order, ...orderStore.get()].slice(0, 30))
        cartStore.set(all.filter((line) => !line.selected))
        return order
      },
      findOrder: (code, phone) =>
        orderStore.get().find(
          (order) =>
            order.code.toLowerCase() === code.trim().toLowerCase() &&
            order.phone === phone.replace(/\D/g, ""),
        ),
    }
  }, [ready, lines, compare, notice, build, orders])

  return <CommerceContext.Provider value={value}>{children}</CommerceContext.Provider>
}

export function useCommerce() {
  const value = useContext(CommerceContext)
  if (!value) throw new Error("Thiếu CommerceProvider")
  return value
}

function subscribeNoop() {
  return () => {}
}

function canBuy(handle: string) {
  const product = findProduct(handle)
  return product != null && canPurchase(product)
}

function stockLimit(handle: string) {
  return findProduct(handle)?.stock ?? 0
}

function updateLine(lines: CartLine[], handle: string, nextQty: (current: number | null) => number) {
  const found = lines.find((line) => line.handle === handle)
  const qty = Math.min(stockLimit(handle), nextQty(found?.qty ?? null))
  if (qty <= 0) return lines.filter((line) => line.handle !== handle)
  if (!found) return [...lines, { handle, qty, selected: true }]
  return lines.map((line) => (line.handle === handle ? { ...line, qty } : line))
}

function emptyBuild() {
  return Object.fromEntries(buildSlots.map((slot) => [slot.id, null])) as Record<string, string | null>
}

const emptyBuildState = emptyBuild()

function sanitizeLine(value: unknown): CartLine[] {
  if (!value || typeof value !== "object") return []
  const handle = (value as { handle?: unknown }).handle
  const qty = (value as { qty?: unknown }).qty
  if (typeof handle !== "string" || !canBuy(handle)) return []
  const count = typeof qty === "number" && qty > 0 ? Math.min(99, Math.floor(qty)) : 1
  const selected = (value as { selected?: unknown }).selected === false ? false : true
  return [{ handle, qty: count, selected }]
}

function sanitizeBuild(value: unknown) {
  const next = emptyBuild()
  if (!value || typeof value !== "object") return next
  for (const slot of buildSlots) {
    const handle = (value as Record<string, unknown>)[slot.id]
    if (typeof handle === "string" && canBuy(handle)) next[slot.id] = handle
  }
  return next
}

function isOrder(value: unknown): value is StoredOrder {
  if (!value || typeof value !== "object") return false
  const order = value as Partial<StoredOrder>
  return typeof order.code === "string" && typeof order.phone === "string" && Array.isArray(order.lines)
}

function orderCode() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Saigon",
    year: "2-digit",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date())
  const pick = (type: string) => parts.find((part) => part.type === type)?.value ?? "00"
  return `YN${pick("year")}${pick("month")}${pick("day")}${Math.floor(1000 + Math.random() * 9000)}`
}

function createStore<T>(key: string, fallback: T, parse: (value: unknown) => T) {
  let cache = fallback
  let raw: string | null = null
  const listeners = new Set<() => void>()
  return {
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    get() {
      if (typeof window === "undefined") return fallback
      const next = localStorage.getItem(key)
      if (next === raw) return cache
      raw = next
      if (!next) {
        cache = fallback
        return cache
      }
      try {
        cache = parse(JSON.parse(next))
      } catch {
        cache = fallback
      }
      return cache
    },
    set(value: T) {
      raw = JSON.stringify(value)
      cache = value
      localStorage.setItem(key, raw)
      listeners.forEach((listener) => listener())
    },
  }
}

const cartStore = createStore(keys.cart, emptyLines, (value) => (Array.isArray(value) ? value.flatMap(sanitizeLine) : emptyLines))
const compareStore = createStore(keys.compare, emptyCompare, (value) =>
  Array.isArray(value) ? value.filter((handle): handle is string => typeof handle === "string" && findProduct(handle) != null) : emptyCompare,
)
const buildStore = createStore(keys.build, emptyBuildState, sanitizeBuild)
const orderStore = createStore(keys.orders, emptyOrders, (value) =>
  Array.isArray(value) ? value.filter(isOrder).slice(0, 30) : emptyOrders,
)
