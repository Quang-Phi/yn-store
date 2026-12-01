import { randomBytes, scrypt, timingSafeEqual } from "node:crypto"
import { readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import { promisify } from "node:util"
import { cookies } from "next/headers"

import { hashToken } from "@/lib/sale-book"

const scryptAsync = promisify(scrypt)
const filePath = path.join(process.cwd(), "src/data/staff.json")
const cookieName = "yn_staff"
const sessionMs = 14 * 24 * 60 * 60 * 1000

type StaffFile = {
  passwordHash: string
  sessions: { tokenHash: string; expiresAt: string }[]
}

const emptyFile = (): StaffFile => ({ passwordHash: "", sessions: [] })

async function readStaff(): Promise<StaffFile> {
  try {
    const raw = JSON.parse(await readFile(filePath, "utf8")) as Partial<StaffFile>
    const sessions = Array.isArray(raw.sessions)
      ? raw.sessions.flatMap((item) => {
          if (!item || typeof item.tokenHash !== "string" || typeof item.expiresAt !== "string") return []
          return [{ tokenHash: item.tokenHash, expiresAt: item.expiresAt }]
        })
      : []
    return { passwordHash: typeof raw.passwordHash === "string" ? raw.passwordHash : "", sessions }
  } catch {
    return emptyFile()
  }
}

async function writeStaff(file: StaffFile) {
  const now = Date.now()
  file.sessions = file.sessions.filter((item) => Date.parse(item.expiresAt) > now).slice(0, 8)
  await writeFile(filePath, `${JSON.stringify(file, null, 2)}\n`)
}

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex")
  const hash = (await scryptAsync(password, salt, 32) as Buffer).toString("hex")
  return `${salt}:${hash}`
}

async function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":")
  if (!salt || !hash || hash.length % 2 !== 0) return false
  const next = (await scryptAsync(password, salt, 32)) as Buffer
  const current = Buffer.from(hash, "hex")
  return next.length === current.length && timingSafeEqual(next, current)
}

export async function staffPasswordSet() {
  const file = await readStaff()
  return file.passwordHash.includes(":")
}

export async function staffSession() {
  const jar = await cookies()
  const token = jar.get(cookieName)?.value ?? ""
  if (!token) return false
  const file = await readStaff()
  const hash = hashToken(token)
  return file.sessions.some((item) => item.tokenHash === hash && Date.parse(item.expiresAt) > Date.now())
}

export async function guardStaffWrite() {
  if (await staffSession()) return null
  return { ok: false as const, message: "Đăng nhập quản trị trước khi lưu." }
}

async function setCookie(token: string) {
  const jar = await cookies()
  jar.set(cookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: sessionMs / 1000,
    secure: process.env.NODE_ENV === "production",
  })
}

function freshSession(file: StaffFile) {
  const token = randomBytes(32).toString("hex")
  file.sessions.unshift({ tokenHash: hashToken(token), expiresAt: new Date(Date.now() + sessionMs).toISOString() })
  return token
}

export async function setupStaffPassword(password: string) {
  if (password.length < 8 || password.length > 72) return { ok: false as const, message: "Mật khẩu quản trị cần từ 8 ký tự." }
  const file = await readStaff()
  if (file.passwordHash.includes(":")) return { ok: false as const, message: "Mật khẩu quản trị đã được đặt." }
  file.passwordHash = await hashPassword(password)
  const token = freshSession(file)
  await writeStaff(file)
  await setCookie(token)
  return { ok: true as const, message: "Đã đặt mật khẩu và vào quản trị." }
}

export async function loginStaffPassword(password: string) {
  const file = await readStaff()
  if (!file.passwordHash.includes(":")) return { ok: false as const, message: "Chưa đặt mật khẩu quản trị." }
  if (!(await verifyPassword(password, file.passwordHash))) return { ok: false as const, message: "Mật khẩu quản trị chưa đúng." }
  const token = freshSession(file)
  await writeStaff(file)
  await setCookie(token)
  return { ok: true as const, message: "Đã vào quản trị." }
}

export async function changeStaffPassword(current: string, next: string) {
  if (!(await staffSession())) return { ok: false as const, message: "Đăng nhập quản trị trước khi đổi mật khẩu." }
  if (next.length < 8 || next.length > 72) return { ok: false as const, message: "Mật khẩu mới cần từ 8 ký tự." }
  const file = await readStaff()
  if (!(await verifyPassword(current, file.passwordHash))) return { ok: false as const, message: "Mật khẩu hiện tại chưa đúng." }
  file.passwordHash = await hashPassword(next)
  file.sessions = []
  const token = freshSession(file)
  await writeStaff(file)
  await setCookie(token)
  return { ok: true as const, message: "Đã đổi mật khẩu quản trị." }
}

export async function logoutStaffSession() {
  const jar = await cookies()
  const token = jar.get(cookieName)?.value ?? ""
  if (token) {
    const file = await readStaff()
    const hash = hashToken(token)
    file.sessions = file.sessions.filter((item) => item.tokenHash !== hash)
    await writeStaff(file).catch(() => undefined)
  }
  jar.set(cookieName, "", { httpOnly: true, path: "/", maxAge: 0 })
}
