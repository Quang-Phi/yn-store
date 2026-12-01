"use server"

import { changeStaffPassword, loginStaffPassword, logoutStaffSession, setupStaffPassword } from "@/lib/staff-gate"

export async function setupStaff(password: string) {
  return setupStaffPassword(password)
}

export async function loginStaff(password: string) {
  return loginStaffPassword(password)
}

export async function changeStaff(current: string, next: string) {
  return changeStaffPassword(current, next)
}

export async function logoutStaff() {
  await logoutStaffSession()
}
