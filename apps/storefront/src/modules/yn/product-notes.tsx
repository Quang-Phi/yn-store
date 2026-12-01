"use client"

import { useEffect, useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type Review = { name: string; score: number; body: string; at: string }

const questions = [
  ["Bảo hành tính từ khi nào?", "Từ ngày trên hóa đơn hoặc phiếu bán của mã hàng đó."],
  ["Đổi trả thế nào?", "Theo trang chính sách đổi trả. Hàng lỗi được tiếp nhận tại cửa hàng."],
  ["Có trả góp không?", "Có đánh dấu ở bước xác nhận. Cửa hàng gọi lại để xem hồ sơ. Trang chưa nối ngân hàng."],
  ["Nhận tại cửa hàng được không?", "Được. Chọn nhận tại cửa hàng khi điền thông tin giao nhận."],
] as const

export function ProductNotes({ handle }: { handle: string }) {
  const key = `ynstore.reviews.${handle}`
  const [rows, setRows] = useState<Review[]>([])
  const [name, setName] = useState("")
  const [score, setScore] = useState(5)
  const [body, setBody] = useState("")
  const [note, setNote] = useState("")

  useEffect(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) ?? "[]") as Review[]
      if (Array.isArray(parsed)) setRows(parsed.filter((item) => item && item.body && item.name).slice(0, 20))
    } catch {
      setRows([])
    }
  }, [key])

  function submit(event: FormEvent) {
    event.preventDefault()
    const nextName = name.trim().slice(0, 40)
    const nextBody = body.trim().slice(0, 400)
    if (nextName.length < 2 || nextBody.length < 8) {
      setNote("Nhập tên và nội dung từ 8 ký tự.")
      return
    }
    const next = [{ name: nextName, score, body: nextBody, at: new Date().toISOString() }, ...rows].slice(0, 20)
    localStorage.setItem(key, JSON.stringify(next))
    setRows(next)
    setBody("")
    setNote("Đã lưu trên trình duyệt này.")
  }

  return (
    <section className="mt-12 grid gap-6 lg:grid-cols-2">
      <div className="rounded-3xl border bg-card p-5 shadow-sm sm:p-6">
        <h2 className="text-xl font-semibold tracking-tight">Đánh giá</h2>
        {rows.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">Chưa có đánh giá trên trình duyệt này.</p> : (
          <ul className="mt-4 space-y-3">
            {rows.map((row) => (
              <li key={`${row.at}-${row.name}`} className="rounded-2xl bg-muted px-3 py-3 text-sm">
                <p className="font-medium">{row.name} · {row.score}/5</p>
                <p className="mt-1 leading-6">{row.body}</p>
              </li>
            ))}
          </ul>
        )}
        <form onSubmit={submit} className="mt-4 grid gap-3">
          <label className="text-sm">
            Tên
            <Input value={name} onChange={(event) => setName(event.target.value)} className="mt-1" />
          </label>
          <label className="text-sm">
            Điểm
            <select value={score} onChange={(event) => setScore(Number(event.target.value))} className="mt-1 h-10 w-full rounded-lg border bg-card px-3">
              {[5, 4, 3, 2, 1].map((item) => <option key={item} value={item}>{item}/5</option>)}
            </select>
          </label>
          <label className="text-sm">
            Nội dung
            <textarea value={body} onChange={(event) => setBody(event.target.value)} rows={3} className="mt-1 w-full rounded-lg border px-3 py-2" />
          </label>
          <Button type="submit" variant="outline">Gửi đánh giá</Button>
          {note ? <p className="text-sm text-muted-foreground">{note}</p> : null}
        </form>
      </div>
      <div className="rounded-3xl border bg-card p-5 shadow-sm sm:p-6">
        <h2 className="text-xl font-semibold tracking-tight">Câu hỏi thường gặp</h2>
        <div className="mt-4 space-y-4">
          {questions.map(([title, answer]) => (
            <div key={title}>
              <p className="font-medium">{title}</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{answer}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
