import type { Metadata } from "next"
import Link from "next/link"

import { newsPosts } from "@/data/news"

export const metadata: Metadata = { title: "Tin tức" }

export default function NewsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Tin tức</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">Ghi chú mua hàng từ cửa hàng. Không phải thông cáo hãng.</p>
      <ul className="mt-6 space-y-3">
        {newsPosts.map((post) => (
          <li key={post.slug}>
            <Link href={`/tin-tuc/${post.slug}`} className="block rounded-2xl border bg-card p-4 shadow-sm hover:border-primary/40">
              <p className="text-xs text-muted-foreground">{formatDate(post.date)}</p>
              <p className="mt-1 font-semibold">{post.title}</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{post.summary}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

function formatDate(value: string) {
  const [year, month, day] = value.split("-")
  if (!year || !month || !day) return value
  return `${day}/${month}/${year}`
}
