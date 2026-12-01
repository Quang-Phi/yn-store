import { readFile, writeFile } from "node:fs/promises"
import path from "node:path"

import { cmsPages } from "@/data/catalog"
import { newsPosts } from "@/data/news"

const filePath = path.join(process.cwd(), "src/data/site-content.json")

export type PageGroup = "policy" | "about" | "hidden"

export type SitePage = {
  slug: string
  title: string
  body: string
  group: PageGroup
}

export type SitePost = {
  slug: string
  title: string
  date: string
  summary: string
  body: string
}

export type SiteContent = {
  pages: SitePage[]
  posts: SitePost[]
}

const policySlugs = new Set([
  "chinh-sach-bao-hanh-doi-tra",
  "huong-dan-dat-hang",
  "chinh-sach-van-chuyen",
  "chinh-sach-thanh-toan",
])

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export function seedContent(): SiteContent {
  const pages = Object.entries(cmsPages).map(([slug, page]) => ({
    slug,
    title: page.title,
    body: page.body,
    group: (policySlugs.has(slug) ? "policy" : "about") as PageGroup,
  }))
  const posts = newsPosts.map((post) => ({
    slug: post.slug,
    title: post.title,
    date: post.date,
    summary: post.summary,
    body: post.body.join("\n\n"),
  }))
  return { pages, posts }
}

export async function readContent(): Promise<SiteContent> {
  try {
    return sanitizeContent(JSON.parse(await readFile(filePath, "utf8")))
  } catch {
    return seedContent()
  }
}

export async function writeContent(value: unknown) {
  const content = sanitizeContent(value)
  if (content.pages.length === 0) return { ok: false as const, message: "Cần ít nhất một trang." }
  await writeFile(filePath, `${JSON.stringify(content, null, 2)}\n`)
  return { ok: true as const, content, message: "Đã lưu nội dung." }
}

export function pageParagraphs(body: string) {
  return body.split(/\n\n+/).map((item) => item.trim()).filter(Boolean)
}

function sanitizeContent(value: unknown): SiteContent {
  const raw = value && typeof value === "object" ? value as Partial<SiteContent> : {}
  const pages = Array.isArray(raw.pages) ? raw.pages.flatMap(sanitizePage) : []
  const posts = Array.isArray(raw.posts) ? raw.posts.flatMap(sanitizePost) : []
  const seenPages = new Set<string>()
  const seenPosts = new Set<string>()
  return {
    pages: pages.filter((page) => {
      if (seenPages.has(page.slug)) return false
      seenPages.add(page.slug)
      return true
    }).slice(0, 40),
    posts: posts.filter((post) => {
      if (seenPosts.has(post.slug)) return false
      seenPosts.add(post.slug)
      return true
    }).slice(0, 40),
  }
}

function sanitizePage(value: unknown): SitePage[] {
  if (!value || typeof value !== "object") return []
  const raw = value as Partial<SitePage>
  const slug = String(raw.slug ?? "").trim()
  const title = String(raw.title ?? "").trim().slice(0, 120)
  const body = String(raw.body ?? "").trim().slice(0, 8000)
  if (!slugPattern.test(slug) || title.length < 2 || body.length < 8) return []
  const group = raw.group === "policy" || raw.group === "hidden" ? raw.group : "about"
  return [{ slug, title, body, group }]
}

function sanitizePost(value: unknown): SitePost[] {
  if (!value || typeof value !== "object") return []
  const raw = value as Partial<SitePost>
  const slug = String(raw.slug ?? "").trim()
  const title = String(raw.title ?? "").trim().slice(0, 140)
  const summary = String(raw.summary ?? "").trim().slice(0, 280)
  const body = String(raw.body ?? "").trim().slice(0, 8000)
  const date = /^\d{4}-\d{2}-\d{2}$/.test(String(raw.date ?? "")) ? String(raw.date) : new Date().toISOString().slice(0, 10)
  if (!slugPattern.test(slug) || title.length < 2 || summary.length < 8 || body.length < 8) return []
  return [{ slug, title, date, summary, body }]
}
