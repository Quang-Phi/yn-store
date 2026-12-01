"use server"

import { cookies } from "next/headers"

import {
  accountForToken,
  changePasswordInBook,
  confirmRegisterInBook,
  confirmResetInBook,
  deleteSession,
  loginWithPassword,
  updateProfileInBook,
  ordersForToken,
  startRegisterInBook,
  startResetInBook,
} from "@/lib/account-engine"

const cookieName = "yn_session"

export async function startRegister(input: { name: string; target: string; password: string }) {
  return startRegisterInBook(input)
}

export async function confirmRegister(input: { challengeId: string; code: string }) {
  const result = await confirmRegisterInBook(input.challengeId, input.code)
  if (!result.ok) return result
  await setSession(result.token)
  return { ok: true as const, name: result.name, message: result.message }
}

export async function loginAccount(input: { target: string; password: string }) {
  const result = await loginWithPassword(input.target, input.password)
  if (!result.ok) return result
  await setSession(result.token)
  return { ok: true as const, name: result.name, message: result.message }
}

export async function startReset(input: { target: string }) {
  return startResetInBook(input.target)
}

export async function confirmReset(input: { challengeId: string; code: string; password: string }) {
  return confirmResetInBook(input.challengeId, input.code, input.password)
}

export async function currentAccount() {
  const jar = await cookies()
  return accountForToken(jar.get(cookieName)?.value ?? "")
}

export async function listMyOrders() {
  const jar = await cookies()
  return ordersForToken(jar.get(cookieName)?.value ?? "")
}

export async function changePassword(input: { current: string; next: string }) {
  const jar = await cookies()
  return changePasswordInBook(jar.get(cookieName)?.value ?? "", input.current, input.next)
}

export async function updateProfile(input: { name: string; phone: string }) {
  const jar = await cookies()
  return updateProfileInBook(jar.get(cookieName)?.value ?? "", input)
}

export async function logoutAccount() {
  const jar = await cookies()
  const token = jar.get(cookieName)?.value ?? ""
  if (token) await deleteSession(token)
  jar.delete(cookieName)
  return { ok: true as const }
}

async function setSession(token: string) {
  const jar = await cookies()
  jar.set(cookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
    secure: process.env.NODE_ENV === "production",
  })
}
