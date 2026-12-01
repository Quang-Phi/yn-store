import { AsyncLocalStorage } from "node:async_hooks"
import { randomBytes } from "node:crypto"
import { readFile } from "node:fs/promises"
import path from "node:path"

import postgres from "postgres"

import { putStock, stockOf } from "@/lib/catalog-store"
import type { CatalogOpsFile } from "@/lib/catalog-ops"
import {
  sanitizeBook,
  type AccountRecord,
  type Book,
  type Challenge,
  type Hold,
  type IdempotencyRow,
  type SessionRecord,
} from "@/lib/sale-book"
import type { OrderRecord } from "@/lib/order-model"

type Sql = ReturnType<typeof postgres>
type Query = Sql | postgres.TransactionSql

const saleTx = new AsyncLocalStorage<postgres.TransactionSql>()
const lockKey = "4815162342"
let client: Sql | null = null
let ready: Promise<void> | null = null

export function usesDatabase() {
  return Boolean(process.env.DATABASE_URL)
}

function sql() {
  if (!process.env.DATABASE_URL) throw new Error("Thiếu DATABASE_URL.")
  if (!client) {
    client = postgres(process.env.DATABASE_URL, {
      max: 10,
      idle_timeout: 20,
      connect_timeout: 10,
      onnotice: () => undefined,
    })
  }
  return client
}

export async function ensureSchema() {
  if (!usesDatabase()) return
  if (!ready) ready = migrate()
  await ready
}

async function migrate() {
  const file = path.join(process.cwd(), "db/001_sale.sql")
  await sql().unsafe(await readFile(file, "utf8"))
  await seedPepper()
}

async function seedPepper() {
  await sql()`
    insert into shop_meta (key, value)
    values ('pepper', ${randomBytes(32).toString("hex")})
    on conflict (key) do nothing
  `
}

export function withDatabaseLock<T>(task: () => Promise<T>) {
  return ensureSchema().then(() =>
    sql().begin(async (tx) => {
      await tx.unsafe(`select pg_advisory_xact_lock(${lockKey})`)
      return saleTx.run(tx, task)
    }),
  )
}

export async function readBookFromDatabase() {
  await ensureSchema()
  const current = saleTx.getStore()
  if (current) return loadBook(current)
  return sql().begin((tx) => loadBook(tx))
}

export async function writeBookToDatabase(book: Book) {
  await ensureSchema()
  const run = (query: Query) => withSavepoint(query, "sale_book", () => replaceBook(query, book))
  const current = saleTx.getStore()
  if (current) return run(current)
  return sql().begin((tx) => run(tx))
}

export async function persistSale(before: CatalogOpsFile, ops: CatalogOpsFile, book: Book) {
  await ensureSchema()
  const run = (query: Query) =>
    withSavepoint(query, "sale_write", async () => {
      await writeStockDiff(query, before, ops)
      await replaceBook(query, book)
    })
  const current = saleTx.getStore()
  if (current) return run(current)
  return sql().begin((tx) => run(tx))
}

export async function overlayInventory(ops: CatalogOpsFile) {
  if (!usesDatabase()) return
  await ensureSchema()
  const apply = async (query: Query) => {
    const rows = await query<{ handle: string; on_hand: number }[]>`select handle, on_hand from inventory`
    for (const row of rows) putStock(ops, row.handle, row.on_hand)
  }
  const current = saleTx.getStore()
  if (current) return apply(current)
  return sql().begin((tx) => apply(tx))
}

export async function persistInventoryDiff(before: CatalogOpsFile, ops: CatalogOpsFile) {
  if (!usesDatabase()) return
  await ensureSchema()
  const run = (query: Query) => withSavepoint(query, "sale_stock", () => writeStockDiff(query, before, ops))
  const current = saleTx.getStore()
  if (current) return run(current)
  return sql().begin((tx) => run(tx))
}

export async function upsertInventory(handle: string, onHand: number) {
  await ensureSchema()
  const qty = clampStock(onHand)
  await sql()`
    insert into inventory (handle, on_hand) values (${handle}, ${qty})
    on conflict (handle) do update set on_hand = ${qty}
  `
}

export async function readContent(key: string) {
  if (!usesDatabase()) return null
  await ensureSchema()
  const rows = await sql()<{ body: unknown }[]>`select body from content where key = ${key}`
  return rows[0]?.body ?? null
}

export async function writeContent(key: string, body: unknown) {
  await ensureSchema()
  await sql()`
    insert into content (key, body) values (${key}, ${sql().json(body as postgres.JSONValue)})
    on conflict (key) do update set body = ${sql().json(body as postgres.JSONValue)}
  `
}

export async function readOnHand(handle: string) {
  if (!usesDatabase()) return null
  await ensureSchema()
  const rows = await sql()<{ on_hand: number }[]>`select on_hand from inventory where handle = ${handle}`
  return rows[0]?.on_hand ?? null
}

export async function resetSaleTables() {
  await ensureSchema()
  await sql()`truncate table inventory, idempotency, holds, orders, sessions, challenges, accounts, shop_meta`
  ready = null
  await ensureSchema()
}

async function withSavepoint(query: Query, name: string, task: () => Promise<void>) {
  await query.unsafe(`savepoint ${name}`)
  try {
    await task()
    await query.unsafe(`release savepoint ${name}`)
  } catch (error) {
    await query.unsafe(`rollback to savepoint ${name}`).catch(() => undefined)
    throw error
  }
}

async function loadBook(query: Query): Promise<Book> {
  const meta = await query<{ value: string }[]>`select value from shop_meta where key = 'pepper'`
  const orders = await query<{ body: OrderRecord }[]>`select body from orders order by created_at desc`
  const holds = await query<{ order_code: string; handle: string; qty: number; state: Hold["state"]; restorable: boolean; expires_at: Date | null }[]>`
    select order_code, handle, qty, state, restorable, expires_at from holds
  `
  const idempotency = await query<{ key: string; fingerprint: string; code: string }[]>`
    select key, fingerprint, code from idempotency
  `
  const accounts = await query<{ id: string; name: string; email: string; phone: string; password_hash: string; created_at: Date }[]>`
    select id, name, email, phone, password_hash, created_at from accounts order by created_at desc
  `
  const challenges = await query<{ id: string; purpose: Challenge["purpose"]; target: string; channel: Challenge["channel"]; code_hash: string; expires_at: Date; attempts: number; sent_at: Date; payload: string }[]>`
    select id, purpose, target, channel, code_hash, expires_at, attempts, sent_at, payload from challenges order by sent_at desc
  `
  const sessions = await query<{ token_hash: string; account_id: string; expires_at: Date }[]>`
    select token_hash, account_id, expires_at from sessions
  `
  return sanitizeBook({
    pepper: meta[0]?.value,
    orders: orders.map((row) => parseOrderBody(row.body)),
    holds: holds.map((row) => ({
      orderCode: row.order_code,
      handle: row.handle,
      qty: row.qty,
      state: row.state,
      restorable: row.restorable,
      expiresAt: row.expires_at ? new Date(row.expires_at).toISOString() : null,
    })),
    idempotency: idempotency.map((row) => ({ key: row.key, fingerprint: row.fingerprint, code: row.code })),
    accounts: accounts.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      passwordHash: row.password_hash,
      createdAt: new Date(row.created_at).toISOString(),
    })),
    challenges: challenges.map((row) => ({
      id: row.id,
      purpose: row.purpose,
      target: row.target,
      channel: row.channel,
      codeHash: row.code_hash,
      expiresAt: new Date(row.expires_at).toISOString(),
      attempts: row.attempts,
      sentAt: new Date(row.sent_at).toISOString(),
      payload: row.payload,
    })),
    sessions: sessions.map((row) => ({
      tokenHash: row.token_hash,
      accountId: row.account_id,
      expiresAt: new Date(row.expires_at).toISOString(),
    })),
  })
}

async function replaceBook(query: Query, book: Book) {
  const next = sanitizeBook(book)
  const accountIds = new Set(next.accounts.map((account) => account.id))
  await query.unsafe("delete from idempotency")
  await query.unsafe("delete from holds")
  await query.unsafe("delete from sessions")
  await query.unsafe("delete from challenges")
  await query.unsafe("delete from orders")
  await query.unsafe("delete from accounts")
  await query`
    insert into shop_meta (key, value) values ('pepper', ${next.pepper})
    on conflict (key) do update set value = excluded.value
  `
  for (const account of next.accounts) await insertAccount(query, account)
  for (const session of next.sessions) {
    if (accountIds.has(session.accountId)) await insertSession(query, session)
  }
  for (const order of next.orders) {
    await query`
      insert into orders (code, body, created_at)
      values (${order.code}, ${sql().json(order)}, ${order.createdAt})
    `
  }
  for (const hold of next.holds) await insertHold(query, hold)
  for (const row of next.idempotency) await insertIdempotency(query, row)
  for (const challenge of next.challenges) await insertChallenge(query, challenge)
}

async function writeStockDiff(query: Query, before: CatalogOpsFile, ops: CatalogOpsFile) {
  const handles = new Set<string>([
    ...Object.keys(before.items),
    ...Object.keys(ops.items),
    ...before.created.map((item) => item.handle),
    ...ops.created.map((item) => item.handle),
  ])
  for (const handle of handles) {
    const next = stockOf(ops, handle)
    const prev = stockOf(before, handle)
    if (next == null || next === prev) continue
    const qty = clampStock(next)
    await query`
      insert into inventory (handle, on_hand) values (${handle}, ${qty})
      on conflict (handle) do update set on_hand = ${qty}
    `
  }
}

function parseOrderBody(value: unknown) {
  if (typeof value !== "string") return value
  try {
    return JSON.parse(value) as unknown
  } catch {
    return null
  }
}

function clampStock(value: number) {
  return Math.max(0, Math.min(9999, Math.round(value)))
}

function insertAccount(query: Query, account: AccountRecord) {
  return query`
    insert into accounts (id, name, email, phone, password_hash, created_at)
    values (${account.id}, ${account.name}, ${account.email}, ${account.phone}, ${account.passwordHash}, ${account.createdAt})
  `
}

function insertSession(query: Query, session: SessionRecord) {
  return query`
    insert into sessions (token_hash, account_id, expires_at)
    values (${session.tokenHash}, ${session.accountId}, ${session.expiresAt})
  `
}

function insertHold(query: Query, hold: Hold) {
  return query`
    insert into holds (order_code, handle, qty, state, restorable, expires_at)
    values (${hold.orderCode}, ${hold.handle}, ${hold.qty}, ${hold.state}, ${hold.restorable}, ${hold.expiresAt})
  `
}

function insertIdempotency(query: Query, row: IdempotencyRow) {
  return query`
    insert into idempotency (key, fingerprint, code)
    values (${row.key}, ${row.fingerprint}, ${row.code})
  `
}

function insertChallenge(query: Query, challenge: Challenge) {
  return query`
    insert into challenges (id, purpose, target, channel, code_hash, expires_at, attempts, sent_at, payload)
    values (
      ${challenge.id},
      ${challenge.purpose},
      ${challenge.target},
      ${challenge.channel},
      ${challenge.codeHash},
      ${challenge.expiresAt},
      ${challenge.attempts},
      ${challenge.sentAt},
      ${challenge.payload}
    )
  `
}
