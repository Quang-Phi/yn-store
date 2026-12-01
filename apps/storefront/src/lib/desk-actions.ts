"use server"

import { revalidatePath } from "next/cache"

import { guardStaffWrite } from "@/lib/staff-gate"
import { readPromosFile, sanitizePromos, writePromos } from "@/lib/promo-store"
import { readContent, writeContent } from "@/lib/content-store"
import { addReview, allReviews, removeReview, setReviewStatus, type ReviewStatus } from "@/lib/review-store"
import { writeOrderNote } from "@/lib/order-notes"
import { readBook } from "@/lib/sale-book"

export async function savePromoRules(input: unknown) {
  const blocked = await guardStaffWrite()
  if (blocked) return blocked
  const rules = sanitizePromos(input)
  await writePromos(rules)
  revalidatePath("/", "layout")
  revalidatePath("/admin/khuyen-mai")
  return { ok: true as const, rules: await readPromosFile(), message: "Đã lưu mã giảm." }
}

export async function saveSiteContent(input: unknown) {
  const blocked = await guardStaffWrite()
  if (blocked) return blocked
  const result = await writeContent(input)
  if (!result.ok) return result
  revalidatePath("/", "layout")
  revalidatePath("/admin/noi-dung")
  revalidatePath("/tin-tuc")
  return result
}

export async function submitReview(input: { handle: string; name: string; score: number; body: string }) {
  const result = await addReview(input)
  if (result.ok) revalidatePath(`/products/${input.handle}`)
  return result
}

export async function moderateReview(id: string, status: ReviewStatus) {
  const blocked = await guardStaffWrite()
  if (blocked) return blocked
  const result = await setReviewStatus(id, status)
  if (result.ok) revalidatePath("/", "layout")
  return result
}

export async function deleteReview(id: string) {
  const blocked = await guardStaffWrite()
  if (blocked) return blocked
  const result = await removeReview(id)
  if (result.ok) revalidatePath("/", "layout")
  return result
}

export async function listDeskReviews() {
  const blocked = await guardStaffWrite()
  if (blocked) return []
  return allReviews()
}

export async function saveStaffOrderNote(code: string, note: string) {
  const blocked = await guardStaffWrite()
  if (blocked) return blocked
  const book = await readBook()
  if (!book.orders.some((order) => order.code === code)) return { ok: false as const, message: "Không thấy đơn." }
  return writeOrderNote(code, note)
}
