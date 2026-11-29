import { notFound, redirect } from "next/navigation"

import { findDanhMuc } from "@/data/danh-muc"

export const instant = false

export default async function DanhMucPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const entry = findDanhMuc(slug)
  if (!entry) notFound()
  redirect(`/categories/${entry.category}?nhom=${entry.slug}`)
}
