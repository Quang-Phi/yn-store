import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto"
import { readFile, rename, writeFile } from "node:fs/promises"
import path from "node:path"

import { sanitizeOrder, type OrderRecord } from "@/lib/order-model"

const filePath = path.join(process.cwd(), "src/data/sale-book.json")

export type HoldState = "held" | "committed" | "released"

export type Hold = {
  orderCode: string
  handle: string
  qty: number
  state: HoldState
  restorable: boolean
  expiresAt: string | null
}

export type IdempotencyRow = {
  key: string
  fingerprint: string
  code: string
}

export type AccountRecord = {
  id: string
  name: string
  email: string
  phone: string
  passwordHash: string
  createdAt: string
}

export type Challenge = {
  id: string
  purpose: "register" | "reset"
  target: string
  channel: "email" | "phone"
  codeHash: string
  expiresAt: string
  attempts: number
  sentAt: string
  payload: string
}

export type SessionRecord = {
  tokenHash: string
  accountId: string
  expiresAt: string
}

export type Book = {
  pepper: string
  orders: OrderRecord[]
  holds: Hold[]
  idempotency: IdempotencyRow[]
  accounts: AccountRecord[]
  challenges: Challenge[]
  sessions: SessionRecord[]
}

export function emptyBook(): Book {
  return {
    pepper: randomBytes(32).toString("hex"),
    orders: [],
    holds: [],
    idempotency: [],
    accounts: [],
    challenges: [],
    sessions: [],
  }
}

export async function readBook(): Promise<Book> {
  if (process.env.DATABASE_URL) {
    const db = await import("@/lib/sale-db")
    return db.readBookFromDatabase()
  }
  try {
    return sanitizeBook(JSON.parse(await readFile(filePath, "utf8")))
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return emptyBook()
    throw error
  }
}

export async function writeBook(book: Book) {
  if (process.env.DATABASE_URL) {
    const db = await import("@/lib/sale-db")
    return db.writeBookToDatabase(book)
  }
  const next = sanitizeBook(book)
  const tmp = `${filePath}.tmp`
  await writeFile(tmp, `${JSON.stringify(next, null, 2)}\n`)
  await rename(tmp, filePath)
}

export function hashToken(value: string) {
  return createHash("sha256").update(value).digest("hex")
}

export function hashCode(pepper: string, code: string) {
  return createHash("sha256").update(`${pepper}:${code}`).digest("hex")
}

export function codesMatch(pepper: string, code: string, hash: string) {
  const next = Buffer.from(hashCode(pepper, code))
  const current = Buffer.from(hash)
  return next.length === current.length && timingSafeEqual(next, current)
}

export function newOtp() {
  return randomInt(0, 1_000_000).toString().padStart(6, "0")
}

export function newId() {
  return randomBytes(16).toString("hex")
}

export function sanitizeBook(value: unknown): Book {
  const raw = value && typeof value === "object" ? (value as Partial<Book>) : {}
  const pepper = typeof raw.pepper === "string" && /^[a-f0-9]{64}$/.test(raw.pepper) ? raw.pepper : randomBytes(32).toString("hex")
  const orders = Array.isArray(raw.orders)
    ? raw.orders.flatMap((item) => {
        const order = sanitizeOrder(item)
        return order ? [order] : []
      }).slice(0, 500)
    : []
  const codes = new Set(orders.map((order) => order.code))
  const holds = Array.isArray(raw.holds)
    ? raw.holds.flatMap((item) => {
        const hold = sanitizeHold(item)
        return hold && codes.has(hold.orderCode) ? [hold] : []
      })
    : []
  const idempotency = Array.isArray(raw.idempotency)
    ? raw.idempotency.flatMap((item) => {
        const row = sanitizeIdempotency(item)
        return row && codes.has(row.code) ? [row] : []
      }).slice(0, 500)
    : []
  const accounts = Array.isArray(raw.accounts) ? raw.accounts.flatMap((item) => {
    const account = sanitizeAccount(item)
    return account ? [account] : []
  }).slice(0, 500) : []
  const challenges = Array.isArray(raw.challenges) ? raw.challenges.flatMap((item) => {
    const challenge = sanitizeChallenge(item)
    return challenge ? [challenge] : []
  }).slice(0, 200) : []
  const sessions = Array.isArray(raw.sessions) ? raw.sessions.flatMap((item) => {
    const session = sanitizeSession(item)
    return session ? [session] : []
  }).slice(0, 500) : []
  return { pepper, orders, holds, idempotency, accounts, challenges, sessions }
}

function sanitizeHold(value: unknown): Hold | null {
  if (!value || typeof value !== "object") return null
  const raw = value as Partial<Hold>
  if (typeof raw.orderCode !== "string" || typeof raw.handle !== "string") return null
  const qty = Math.round(Number(raw.qty))
  if (!Number.isFinite(qty) || qty < 1 || qty > 99) return null
  const state = raw.state === "held" || raw.state === "committed" || raw.state === "released" ? raw.state : null
  if (!state) return null
  return {
    orderCode: raw.orderCode,
    handle: raw.handle.slice(0, 60),
    qty,
    state,
    restorable: raw.restorable === true && state !== "released",
    expiresAt: typeof raw.expiresAt === "string" ? raw.expiresAt : null,
  }
}

function sanitizeIdempotency(value: unknown): IdempotencyRow | null {
  if (!value || typeof value !== "object") return null
  const raw = value as Partial<IdempotencyRow>
  if (typeof raw.key !== "string" || typeof raw.fingerprint !== "string" || typeof raw.code !== "string") return null
  return { key: raw.key.slice(0, 80), fingerprint: raw.fingerprint.slice(0, 80), code: raw.code }
}

function sanitizeAccount(value: unknown): AccountRecord | null {
  if (!value || typeof value !== "object") return null
  const raw = value as Partial<AccountRecord>
  if (typeof raw.id !== "string" || typeof raw.passwordHash !== "string" || !raw.passwordHash.includes(":")) return null
  const email = typeof raw.email === "string" ? raw.email : ""
  const phone = typeof raw.phone === "string" ? raw.phone : ""
  if (!email && !phone) return null
  return {
    id: raw.id.slice(0, 64),
    name: String(raw.name ?? "").slice(0, 80) || "Khách",
    email,
    phone,
    passwordHash: raw.passwordHash,
    createdAt: typeof raw.createdAt === "string" ? raw.createdAt : new Date().toISOString(),
  }
}

function sanitizeChallenge(value: unknown): Challenge | null {
  if (!value || typeof value !== "object") return null
  const raw = value as Partial<Challenge>
  if (typeof raw.id !== "string" || typeof raw.target !== "string" || typeof raw.codeHash !== "string") return null
  const purpose = raw.purpose === "register" || raw.purpose === "reset" ? raw.purpose : null
  const channel = raw.channel === "email" || raw.channel === "phone" ? raw.channel : null
  if (!purpose || !channel || typeof raw.expiresAt !== "string" || typeof raw.sentAt !== "string") return null
  return {
    id: raw.id.slice(0, 64),
    purpose,
    target: raw.target.slice(0, 120),
    channel,
    codeHash: raw.codeHash,
    expiresAt: raw.expiresAt,
    attempts: Math.max(0, Math.min(10, Math.round(Number(raw.attempts) || 0))),
    sentAt: raw.sentAt,
    payload: typeof raw.payload === "string" ? raw.payload.slice(0, 500) : "",
  }
}

function sanitizeSession(value: unknown): SessionRecord | null {
  if (!value || typeof value !== "object") return null
  const raw = value as Partial<SessionRecord>
  if (typeof raw.tokenHash !== "string" || typeof raw.accountId !== "string" || typeof raw.expiresAt !== "string") return null
  return { tokenHash: raw.tokenHash, accountId: raw.accountId, expiresAt: raw.expiresAt }
}
