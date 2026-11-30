import { readFile, writeFile } from "node:fs/promises"
import path from "node:path"

export type ShopSettings = {
  name: string
  phoneDisplay: string
  email: string
  address: string
  hours: string
  zalo: string
  messenger: string
}

export type EmailSettings = {
  fromName: string
  fromEmail: string
  replyTo: string
  notifyEmail: string
  host: string
  port: number
  user: string
  onOrder: boolean
  onLowStock: boolean
}

const shopPath = path.join(process.cwd(), "src/data/shop-settings.json")
const emailPath = path.join(process.cwd(), "src/data/email-settings.json")

export async function readShopSettings(): Promise<ShopSettings> {
  return sanitizeShop(JSON.parse(await readFile(shopPath, "utf8")))
}

export async function writeShopSettings(settings: ShopSettings) {
  await writeFile(shopPath, `${JSON.stringify(sanitizeShop(settings), null, 2)}\n`)
}

export async function readEmailSettings(): Promise<EmailSettings> {
  return sanitizeEmail(JSON.parse(await readFile(emailPath, "utf8")))
}

export async function writeEmailSettings(settings: EmailSettings) {
  await writeFile(emailPath, `${JSON.stringify(sanitizeEmail(settings), null, 2)}\n`)
}

export function sanitizeShop(value: unknown): ShopSettings {
  const raw = (value ?? {}) as Partial<ShopSettings>
  const phone = String(raw.phoneDisplay ?? "").replace(/[^\d\s]/g, "").trim()
  return {
    name: text(raw.name, "YN Store", 60),
    phoneDisplay: phone || "0901 437 001",
    email: emailOf(raw.email, "support@ynstore.vn"),
    address: text(raw.address, "", 180),
    hours: text(raw.hours, "", 80),
    zalo: urlOf(raw.zalo, "https://zalo.me/"),
    messenger: urlOf(raw.messenger, "https://m.me/"),
  }
}

export function sanitizeEmail(value: unknown): EmailSettings {
  const raw = (value ?? {}) as Partial<EmailSettings>
  const port = Number(raw.port)
  return {
    fromName: text(raw.fromName, "YN Store", 60),
    fromEmail: emailOf(raw.fromEmail, "support@ynstore.vn"),
    replyTo: emailOf(raw.replyTo, "support@ynstore.vn"),
    notifyEmail: emailOf(raw.notifyEmail, "support@ynstore.vn"),
    host: text(raw.host, "", 120).replace(/\s/g, ""),
    port: port >= 1 && port <= 65535 ? Math.round(port) : 587,
    user: text(raw.user, "", 120),
    onOrder: raw.onOrder !== false,
    onLowStock: raw.onLowStock !== false,
  }
}

function text(value: unknown, fallback: string, max: number) {
  const next = typeof value === "string" ? value.trim().slice(0, max) : ""
  return next || fallback
}

function emailOf(value: unknown, fallback: string) {
  const next = typeof value === "string" ? value.trim().slice(0, 120) : ""
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next) ? next : fallback
}

function urlOf(value: unknown, prefix: string) {
  const next = typeof value === "string" ? value.trim().slice(0, 180) : ""
  return next.startsWith(prefix) ? next : prefix
}
