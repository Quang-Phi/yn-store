import { randomBytes, scrypt, timingSafeEqual } from "node:crypto"
import { promisify } from "node:util"

import {
  codesMatch,
  hashCode,
  hashToken,
  newId,
  newOtp,
  readBook,
  writeBook,
  type AccountRecord,
  type Book,
  type Challenge,
} from "@/lib/sale-book"
import { toStoredPhone } from "@/lib/dial-codes"
import { deliverCode } from "@/lib/otp-delivery"
import { withSaleLock } from "@/lib/sale-lock"

const scryptAsync = promisify(scrypt)
const otpMs = 10 * 60 * 1000
const resendMs = 60 * 1000
const sessionMs = 30 * 24 * 60 * 60 * 1000
const maxAttempts = 5

const resetMessage = "Nếu tài khoản tồn tại, mã xác nhận đã được tạo. Mã có hiệu lực 10 phút và chỉ dùng một lần."
const wrongCode = "Mã không đúng hoặc đã hết hạn."
const wrongLogin = "Email, số điện thoại hoặc mật khẩu chưa đúng."

type AccountResult =
  | { ok: true; challengeId: string; devCode?: string; message: string }
  | { ok: false; message: string }

type PreparedCode =
  | { ok: false; message: string }
  | { ok: true; challengeId: string; message: string }
  | { ok: true; challengeId: string; code: string; channel: "email" | "phone"; target: string }

export async function startRegisterInBook(input: {
  name: string
  target: string
  password: string
}): Promise<AccountResult> {
  const name = input.name.trim().slice(0, 80)
  const target = normalizeTarget(input.target)
  if (name.length < 2) return { ok: false, message: "Nhập họ tên." }
  if (!target) return { ok: false, message: "Nhập email hoặc số điện thoại hợp lệ." }
  if (input.password.length < 8 || input.password.length > 72) return { ok: false, message: "Mật khẩu cần từ 8 ký tự." }
  const passwordHash = await hashPassword(input.password)
  const prepared = await withSaleLock(async (): Promise<PreparedCode> => {
    const book = await readBook()
    if (book.accounts.some((account) => account.email === target.value || account.phone === target.value)) {
      return { ok: false, message: "Tài khoản này đã có. Đăng nhập hoặc đặt lại mật khẩu." }
    }
    const current = book.challenges.find((item) => item.purpose === "register" && item.target === target.value)
    if (current && Date.now() - Date.parse(current.sentAt) < resendMs) {
      return { ok: false, message: "Mã vừa được tạo. Đợi một phút rồi gửi mã mới." }
    }
    const code = newOtp()
    const challenge: Challenge = {
      id: newId(),
      purpose: "register",
      target: target.value,
      channel: target.channel,
      codeHash: hashCode(book.pepper, code),
      expiresAt: new Date(Date.now() + otpMs).toISOString(),
      attempts: 0,
      sentAt: new Date().toISOString(),
      payload: JSON.stringify({
        name,
        passwordHash,
        email: target.channel === "email" ? target.value : "",
        phone: target.channel === "phone" ? target.value : "",
      }),
    }
    replaceChallenge(book, challenge)
    const failed = await saveBook(book)
    if (failed) return { ok: false as const, message: failed }
    return { ok: true as const, challengeId: challenge.id, code, channel: target.channel, target: target.value }
  })
  if (!prepared.ok || !("code" in prepared)) return prepared
  return finishDelivery(prepared, sentMessage(prepared.channel))
}

export async function confirmRegisterInBook(challengeId: string, code: string) {
  return withSaleLock(async () => {
    const book = await readBook()
    const result = takeChallenge(book, challengeId, code, "register")
    if (!result.ok) {
      const failed = result.dirty ? await saveBook(book) : null
      return { ok: false as const, message: failed ?? result.message }
    }
    const payload = parsePayload(result.challenge.payload)
    if (!payload) return { ok: false as const, message: wrongCode }
    if (book.accounts.some((account) => (payload.email && account.email === payload.email) || (payload.phone && account.phone === payload.phone))) {
      book.challenges = book.challenges.filter((item) => item.id !== result.challenge.id)
      await saveBook(book)
      return { ok: false as const, message: "Tài khoản này đã có. Đăng nhập hoặc đặt lại mật khẩu." }
    }
    const account: AccountRecord = {
      id: newId(),
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      passwordHash: payload.passwordHash,
      createdAt: new Date().toISOString(),
    }
    book.accounts.unshift(account)
    book.challenges = book.challenges.filter((item) => item.id !== result.challenge.id)
    const token = openSession(book, account.id)
    const failed = await saveBook(book)
    if (failed) return { ok: false as const, message: failed }
    return { ok: true as const, name: account.name, token, message: "Đã xác nhận và đăng nhập." }
  })
}

export async function loginWithPassword(target: string, password: string) {
  const normalized = normalizeTarget(target)
  if (!normalized || password.length < 8) return { ok: false as const, message: wrongLogin }
  return withSaleLock(async () => {
    const book = await readBook()
    const account = book.accounts.find((item) => item.email === normalized.value || item.phone === normalized.value)
    const valid = await verifyPassword(password, account?.passwordHash ?? dummyHash)
    if (!account || !valid) return { ok: false as const, message: wrongLogin }
    const token = openSession(book, account.id)
    const failed = await saveBook(book)
    if (failed) return { ok: false as const, message: failed }
    return { ok: true as const, name: account.name, token, message: "Đã đăng nhập." }
  })
}

export async function startResetInBook(target: string): Promise<AccountResult> {
  const normalized = normalizeTarget(target)
  if (!normalized) return { ok: true, challengeId: "", message: resetMessage }
  const prepared = await withSaleLock(async (): Promise<PreparedCode> => {
    const book = await readBook()
    const account = book.accounts.find((item) => item.email === normalized.value || item.phone === normalized.value)
    if (!account) {
      hashCode(book.pepper, "000000")
      return { ok: true, challengeId: "", message: resetMessage }
    }
    const current = book.challenges.find((item) => item.purpose === "reset" && item.target === normalized.value)
    if (current && Date.now() - Date.parse(current.sentAt) < resendMs) {
      return { ok: true, challengeId: current.id, message: resetMessage }
    }
    const code = newOtp()
    const challenge: Challenge = {
      id: newId(),
      purpose: "reset",
      target: normalized.value,
      channel: normalized.channel,
      codeHash: hashCode(book.pepper, code),
      expiresAt: new Date(Date.now() + otpMs).toISOString(),
      attempts: 0,
      sentAt: new Date().toISOString(),
      payload: account.id,
    }
    replaceChallenge(book, challenge)
    const failed = await saveBook(book)
    if (failed) return { ok: false as const, message: failed }
    return { ok: true as const, challengeId: challenge.id, code, channel: normalized.channel, target: normalized.value }
  })
  if (!prepared.ok || !("code" in prepared)) return prepared
  return finishDelivery(prepared, resetMessage)
}

export async function confirmResetInBook(challengeId: string, code: string, password: string) {
  if (password.length < 8 || password.length > 72) return { ok: false as const, message: "Mật khẩu mới cần từ 8 ký tự." }
  const passwordHash = await hashPassword(password)
  return withSaleLock(async () => {
    const book = await readBook()
    const result = takeChallenge(book, challengeId, code, "reset")
    if (!result.ok) {
      const failed = result.dirty ? await saveBook(book) : null
      return { ok: false as const, message: failed ?? result.message }
    }
    const account = book.accounts.find((item) => item.id === result.challenge.payload || item.email === result.challenge.target || item.phone === result.challenge.target)
    if (!account) return { ok: false as const, message: wrongCode }
    account.passwordHash = passwordHash
    book.challenges = book.challenges.filter((item) => item.id !== result.challenge.id)
    book.sessions = book.sessions.filter((session) => session.accountId !== account.id)
    const failed = await saveBook(book)
    if (failed) return { ok: false as const, message: failed }
    return { ok: true as const, message: "Đã đổi mật khẩu. Đăng nhập bằng mật khẩu mới." }
  })
}

export async function accountForToken(token: string) {
  if (!token) return null
  const book = await readBook()
  const account = accountFromToken(book, token)
  if (!account) return null
  return { name: account.name, email: account.email, phone: account.phone }
}

export async function ordersForToken(token: string) {
  if (!token) return []
  const book = await readBook()
  const account = accountFromToken(book, token)
  if (!account) return []
  const email = account.email.toLowerCase()
  return book.orders.filter(
    (order) => (account.phone && order.phone === account.phone) || (email && order.email.toLowerCase() === email),
  )
}

export async function changePasswordInBook(token: string, current: string, next: string) {
  if (!token) return { ok: false as const, message: "Phiên đăng nhập đã hết. Đăng nhập lại." }
  if (next.length < 8 || next.length > 72) return { ok: false as const, message: "Mật khẩu mới cần từ 8 ký tự." }
  if (next === current) return { ok: false as const, message: "Mật khẩu mới cần khác mật khẩu đang dùng." }
  const passwordHash = await hashPassword(next)
  return withSaleLock(async () => {
    const book = await readBook()
    const account = accountFromToken(book, token)
    if (!account) return { ok: false as const, message: "Phiên đăng nhập đã hết. Đăng nhập lại." }
    const valid = await verifyPassword(current, account.passwordHash)
    if (!valid) return { ok: false as const, message: "Mật khẩu hiện tại chưa đúng." }
    account.passwordHash = passwordHash
    const hash = hashToken(token)
    book.sessions = book.sessions.filter((session) => session.accountId !== account.id || session.tokenHash === hash)
    const failed = await saveBook(book)
    if (failed) return { ok: false as const, message: failed }
    return { ok: true as const, message: "Đã đổi mật khẩu." }
  })
}

export async function updateProfileInBook(token: string, input: { name: string; phone: string }) {
  if (!token) return { ok: false as const, message: "Phiên đăng nhập đã hết. Đăng nhập lại." }
  const name = input.name.trim().slice(0, 80)
  const phone = input.phone.replace(/\D/g, "").slice(0, 10)
  if (name.length < 2) return { ok: false as const, message: "Nhập họ tên." }
  if (phone && !/^0\d{9}$/.test(phone)) return { ok: false as const, message: "Số điện thoại cần 10 số, bắt đầu bằng 0." }
  return withSaleLock(async () => {
    const book = await readBook()
    const account = accountFromToken(book, token)
    if (!account) return { ok: false as const, message: "Phiên đăng nhập đã hết. Đăng nhập lại." }
    if (phone && book.accounts.some((item) => item.id !== account.id && item.phone === phone)) {
      return { ok: false as const, message: "Số này đang dùng cho tài khoản khác." }
    }
    account.name = name
    if (phone) account.phone = phone
    const failed = await saveBook(book)
    if (failed) return { ok: false as const, message: failed }
    return { ok: true as const, message: "Đã lưu hồ sơ.", name, phone: account.phone }
  })
}

export async function deleteSession(token: string) {
  if (!token) return
  await withSaleLock(async () => {
    const book = await readBook()
    const hash = hashToken(token)
    book.sessions = book.sessions.filter((session) => session.tokenHash !== hash)
    await saveBook(book)
  })
}

function accountFromToken(book: Book, token: string) {
  const session = book.sessions.find((item) => item.tokenHash === hashToken(token) && Date.parse(item.expiresAt) > Date.now())
  if (!session) return null
  return book.accounts.find((item) => item.id === session.accountId) ?? null
}

function takeChallenge(book: Book, challengeId: string, code: string, purpose: Challenge["purpose"]) {
  const challenge = book.challenges.find((item) => item.id === challengeId && item.purpose === purpose)
  if (!challenge || Date.parse(challenge.expiresAt) <= Date.now()) {
    return { ok: false as const, dirty: false, message: wrongCode }
  }
  challenge.attempts += 1
  if (challenge.attempts > maxAttempts) {
    book.challenges = book.challenges.filter((item) => item.id !== challenge.id)
    return { ok: false as const, dirty: true, message: wrongCode }
  }
  if (!codesMatch(book.pepper, code.trim(), challenge.codeHash)) {
    return { ok: false as const, dirty: true, message: wrongCode }
  }
  return { ok: true as const, challenge }
}

function replaceChallenge(book: Book, challenge: Challenge) {
  book.challenges = book.challenges.filter((item) => !(item.purpose === challenge.purpose && item.target === challenge.target))
  book.challenges.unshift(challenge)
}

function openSession(book: Book, accountId: string) {
  const token = randomBytes(32).toString("hex")
  const now = Date.now()
  const others = book.sessions.filter((session) => session.accountId !== accountId && Date.parse(session.expiresAt) > now)
  const own = book.sessions.filter((session) => session.accountId === accountId && Date.parse(session.expiresAt) > now).slice(0, 4)
  book.sessions = [
    { tokenHash: hashToken(token), accountId, expiresAt: new Date(now + sessionMs).toISOString() },
    ...own,
    ...others,
  ]
  return token
}

async function saveBook(book: Book) {
  try {
    await writeBook(book)
    return null
  } catch (error) {
    console.error(error)
    const code = (error as NodeJS.ErrnoException).code
    if (code === "EROFS" || code === "EPERM" || code === "EACCES") return "Máy chủ không ghi được sổ tài khoản."
    return "Chưa lưu được tài khoản."
  }
}

function sentMessage(channel: "email" | "phone") {
  return channel === "email"
    ? "Mã 6 số đã gửi tới email này. Mã có hiệu lực 10 phút và chỉ dùng một lần."
    : "Mã 6 số đã gửi tới số điện thoại này. Mã có hiệu lực 10 phút và chỉ dùng một lần."
}

async function finishDelivery(
  prepared: { challengeId: string; code: string; channel: "email" | "phone"; target: string },
  message: string,
): Promise<AccountResult> {
  const sent = await deliverCode({
    channel: prepared.channel,
    target: prepared.target,
    code: prepared.code,
    requestId: prepared.challengeId,
  })
  if (!sent.ok) {
    await withSaleLock(async () => {
      const book = await readBook()
      book.challenges = book.challenges.filter((item) => item.id !== prepared.challengeId)
      await saveBook(book)
    })
    return { ok: false, message: sent.message }
  }
  return { ok: true, challengeId: prepared.challengeId, ...(sent.exposeCode ? { devCode: prepared.code } : {}), message }
}

function normalizeTarget(value: string) {
  const text = value.trim()
  if (text.includes("@")) {
    const email = text.toLowerCase()
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? { channel: "email" as const, value: email } : null
  }
  const phone = toStoredPhone(text)
  return phone ? { channel: "phone" as const, value: phone } : null
}

function parsePayload(value: string) {
  try {
    const raw = JSON.parse(value) as { name?: unknown; passwordHash?: unknown; email?: unknown; phone?: unknown }
    if (typeof raw.name !== "string" || typeof raw.passwordHash !== "string" || !raw.passwordHash.includes(":")) return null
    return {
      name: raw.name,
      passwordHash: raw.passwordHash,
      email: typeof raw.email === "string" ? raw.email : "",
      phone: typeof raw.phone === "string" ? raw.phone : "",
    }
  } catch {
    return null
  }
}

const dummyHash = `${"00".repeat(16)}:${"11".repeat(32)}`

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
