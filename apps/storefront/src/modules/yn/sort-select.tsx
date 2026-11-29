"use client"

import { useRouter } from "next/navigation"

const options = [
  ["featured", "Nổi bật"],
  ["price-asc", "Giá tăng dần"],
  ["price-desc", "Giá giảm dần"],
  ["name", "Tên A–Z"],
] as const

export function SortSelect({
  slug,
  nhom,
  sort,
}: {
  slug: string
  nhom?: string
  sort: string
}) {
  const router = useRouter()

  return (
    <label className="flex items-center gap-2 text-sm text-muted-foreground">
      Sắp xếp
      <select
        value={options.some(([value]) => value === sort) ? sort : "featured"}
        className="h-9 rounded-full border bg-card px-3 text-sm text-foreground"
        onChange={(event) => {
          const query = new URLSearchParams()
          if (nhom) query.set("nhom", nhom)
          if (event.target.value !== "featured") query.set("sort", event.target.value)
          const search = query.toString()
          router.push(search ? `/categories/${slug}?${search}` : `/categories/${slug}`)
        }}
      >
        {options.map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </label>
  )
}
