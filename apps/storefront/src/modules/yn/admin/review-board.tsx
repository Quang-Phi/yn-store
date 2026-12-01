"use client"

import { useState, useTransition } from "react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { deleteReview, moderateReview } from "@/lib/desk-actions"
import type { StoreReview } from "@/lib/review-store"

export function ReviewBoard({ initial }: { initial: StoreReview[] }) {
  const [rows, setRows] = useState(initial)
  const [message, setMessage] = useState("")
  const [pending, startTransition] = useTransition()

  function run(task: () => Promise<{ ok: boolean; message: string }>, id: string, next?: StoreReview["status"] | "gone") {
    startTransition(async () => {
      const result = await task()
      setMessage(result.message)
      if (!result.ok) return
      setRows((current) => (
        next === "gone" ? current.filter((item) => item.id !== id) : current.map((item) => (item.id === id && next ? { ...item, status: next } : item))
      ))
    })
  }

  return (
    <div className="space-y-3">
      {message ? <p className="text-sm text-primary">{message}</p> : null}
      {rows.length === 0 ? <p className="rounded-2xl border bg-card px-4 py-6 text-sm text-muted-foreground">Chưa có đánh giá.</p> : null}
      {rows.map((row) => (
        <article key={row.id} className="rounded-2xl border bg-card p-4">
          <p className="text-sm font-medium">{row.name} · {row.score}/5 · {label(row.status)}</p>
          <p className="mt-1 text-sm leading-6">{row.body}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            <Link href={`/products/${row.handle}`} className="hover:underline">{row.handle}</Link>
            {" · "}
            {new Date(row.at).toLocaleString("vi-VN", { timeZone: "Asia/Saigon" })}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button type="button" size="sm" disabled={pending || row.status === "shown"} onClick={() => run(() => moderateReview(row.id, "shown"), row.id, "shown")}>Hiện</Button>
            <Button type="button" size="sm" variant="outline" disabled={pending || row.status === "hidden"} onClick={() => run(() => moderateReview(row.id, "hidden"), row.id, "hidden")}>Ẩn</Button>
            <Button type="button" size="sm" variant="ghost" disabled={pending} onClick={() => run(() => deleteReview(row.id), row.id, "gone")}>Xóa</Button>
          </div>
        </article>
      ))}
    </div>
  )
}

function label(status: StoreReview["status"]) {
  if (status === "shown") return "Đang hiện"
  if (status === "hidden") return "Đã ẩn"
  return "Chờ xem"
}
