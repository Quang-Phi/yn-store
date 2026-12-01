"use client"

import { useState, useTransition } from "react"

import { Button } from "@/components/ui/button"
import { saveSiteContent } from "@/lib/desk-actions"
import type { PageGroup, SiteContent, SitePage, SitePost } from "@/lib/content-store"

const field = "mt-1 h-9 w-full rounded-lg border bg-background px-2 text-sm"

export function ContentDesk({ initial }: { initial: SiteContent }) {
  const [pages, setPages] = useState(initial.pages)
  const [posts, setPosts] = useState(initial.posts)
  const [message, setMessage] = useState("")
  const [pending, startTransition] = useTransition()

  function save() {
    startTransition(async () => {
      const result = await saveSiteContent({ pages, posts })
      setMessage(result.message)
      if (result.ok) {
        setPages(result.content.pages)
        setPosts(result.content.posts)
      }
    })
  }

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">Trang chính sách và giới thiệu</h2>
          <Button type="button" variant="outline" onClick={() => setPages((current) => [...current, blankPage()])}>Thêm trang</Button>
        </div>
        {pages.map((page, index) => (
          <article key={`${page.slug}-${index}`} className="space-y-3 rounded-2xl border bg-card p-4">
            <div className="grid gap-3 md:grid-cols-3">
              <label className="text-sm">
                Đường dẫn
                <input value={page.slug} onChange={(event) => setPages(replacePage(pages, index, { slug: slugify(event.target.value) }))} className={field} />
              </label>
              <label className="text-sm">
                Tiêu đề
                <input value={page.title} onChange={(event) => setPages(replacePage(pages, index, { title: event.target.value }))} className={field} />
              </label>
              <label className="text-sm">
                Chỗ hiện
                <select value={page.group} onChange={(event) => setPages(replacePage(pages, index, { group: event.target.value as PageGroup }))} className={field}>
                  <option value="policy">Cột chính sách</option>
                  <option value="about">Cột cửa hàng</option>
                  <option value="hidden">Không đưa vào chân trang</option>
                </select>
              </label>
            </div>
            <label className="block text-sm">
              Nội dung
              <textarea value={page.body} rows={6} onChange={(event) => setPages(replacePage(pages, index, { body: event.target.value }))} className="mt-1 w-full rounded-lg border bg-background px-2 py-2 text-sm" />
            </label>
            <p className="text-xs text-muted-foreground">Xuống dòng hai lần để tách đoạn. Trang mở tại /pages/{page.slug || "..."}</p>
            <Button type="button" variant="ghost" onClick={() => setPages(pages.filter((_, itemIndex) => itemIndex !== index))}>Xóa trang</Button>
          </article>
        ))}
      </section>
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">Tin tức</h2>
          <Button type="button" variant="outline" onClick={() => setPosts((current) => [blankPost(), ...current])}>Thêm tin</Button>
        </div>
        {posts.map((post, index) => (
          <article key={`${post.slug}-${index}`} className="space-y-3 rounded-2xl border bg-card p-4">
            <div className="grid gap-3 md:grid-cols-3">
              <label className="text-sm">
                Đường dẫn
                <input value={post.slug} onChange={(event) => setPosts(replacePost(posts, index, { slug: slugify(event.target.value) }))} className={field} />
              </label>
              <label className="text-sm md:col-span-2">
                Tiêu đề
                <input value={post.title} onChange={(event) => setPosts(replacePost(posts, index, { title: event.target.value }))} className={field} />
              </label>
              <label className="text-sm">
                Ngày
                <input type="date" value={post.date} onChange={(event) => setPosts(replacePost(posts, index, { date: event.target.value }))} className={field} />
              </label>
              <label className="text-sm md:col-span-2">
                Tóm tắt
                <input value={post.summary} onChange={(event) => setPosts(replacePost(posts, index, { summary: event.target.value }))} className={field} />
              </label>
            </div>
            <label className="block text-sm">
              Bài viết
              <textarea value={post.body} rows={6} onChange={(event) => setPosts(replacePost(posts, index, { body: event.target.value }))} className="mt-1 w-full rounded-lg border bg-background px-2 py-2 text-sm" />
            </label>
            <Button type="button" variant="ghost" onClick={() => setPosts(posts.filter((_, itemIndex) => itemIndex !== index))}>Xóa tin</Button>
          </article>
        ))}
      </section>
      <Button type="button" disabled={pending} onClick={save}>{pending ? "Đang lưu" : "Lưu nội dung"}</Button>
      {message ? <p className="text-sm text-primary">{message}</p> : null}
    </div>
  )
}

function replacePage(pages: SitePage[], index: number, patch: Partial<SitePage>) {
  return pages.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item))
}

function replacePost(posts: SitePost[], index: number, patch: Partial<SitePost>) {
  return posts.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item))
}

function blankPage(): SitePage {
  return { slug: "", title: "", body: "", group: "about" }
}

function blankPost(): SitePost {
  return { slug: "", title: "", date: new Date().toISOString().slice(0, 10), summary: "", body: "" }
}

function slugify(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
}
