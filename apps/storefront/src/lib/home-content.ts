import { highlightCategories, homeBlocks, type HomeTab } from "@/data/catalog"

export type HomeOffer = { title: string; text: string; href: string }
export type HomeService = { label: string; href: string; icon: "shield" | "wrench" | "headset" | "truck" }
export type HomeFeature = { label: string; href: string; image: string }
export type HomeBlockContent = { title: string; tabs: HomeTab[] }

export type HomeContent = {
  featureTitle: string
  offers: HomeOffer[]
  services: HomeService[]
  features: HomeFeature[]
  blocks: HomeBlockContent[]
}

const icons = new Set<HomeService["icon"]>(["shield", "wrench", "headset", "truck"])

export const seedHomeContent: HomeContent = {
  featureTitle: "Danh mục nổi bật",
  offers: [
    {
      title: "Khai trương rộn ràng",
      text: "Quà tặng cho đơn PC lắp tại cửa hàng.",
      href: "/pages/huong-dan-dat-hang",
    },
    {
      title: "Phí giao hàng",
      text: "Nội thành 30.000đ, tỉnh khác 50.000đ, nhận tại cửa hàng không tính phí.",
      href: "/pages/chinh-sach-van-chuyen",
    },
    {
      title: "Đặt online, gọi xác nhận",
      text: "Nhân viên kiểm đơn trước khi giao.",
      href: "/pages/chinh-sach-thanh-toan",
    },
  ],
  services: [
    { icon: "shield", label: "Kiểm tra giờ đầu", href: "/pages/chinh-sach-bao-hanh-doi-tra" },
    { icon: "wrench", label: "Bảo hành lắp ráp 12 tháng", href: "/pages/chinh-sach-bao-hanh-doi-tra" },
    { icon: "headset", label: "Hỗ trợ lắp đặt", href: "/pages/huong-dan-dat-hang" },
    { icon: "truck", label: "Phí vận chuyển", href: "/pages/chinh-sach-van-chuyen" },
  ],
  features: highlightCategories.map((item) => ({ ...item })),
  blocks: homeBlocks.map((block) => ({
    title: block.title,
    tabs: block.tabs.map((tab) => ({ ...tab })),
  })),
}

export function sanitizeHomeContent(input: unknown): { ok: true; content: HomeContent } | { ok: false; message: string } {
  const raw = (input ?? {}) as Partial<HomeContent>
  const offers = list(raw.offers, 6).flatMap((item) => {
    const row = item as Partial<HomeOffer>
    const title = clip(row.title, 60)
    const text = clip(row.text, 180)
    const href = linkPath(row.href)
    return title && text && href ? [{ title, text, href }] : []
  })
  const services = list(raw.services, 8).flatMap((item) => {
    const row = item as Partial<HomeService>
    const label = clip(row.label, 60)
    const href = linkPath(row.href)
    const icon = icons.has(row.icon as HomeService["icon"]) ? (row.icon as HomeService["icon"]) : "shield"
    return label && href ? [{ label, href, icon }] : []
  })
  const features = list(raw.features, 12).flatMap((item) => {
    const row = item as Partial<HomeFeature>
    const label = clip(row.label, 40)
    const href = linkPath(row.href)
    const image = imagePath(row.image)
    return label && href && image ? [{ label, href, image }] : []
  })
  const blocks = list(raw.blocks, 8).flatMap((item) => {
    const row = item as Partial<HomeBlockContent>
    const title = clip(row.title, 60)
    const tabs = list(row.tabs, 8).flatMap((tab) => cleanTab(tab))
    return title && tabs.length > 0 ? [{ title, tabs }] : []
  })
  if (offers.length === 0 || services.length === 0 || features.length === 0 || blocks.length === 0) {
    return { ok: false, message: "Cần ít nhất một thẻ giới thiệu, một dịch vụ, một danh mục nổi bật và một khối sản phẩm." }
  }
  return {
    ok: true,
    content: { featureTitle: clip(raw.featureTitle, 60) || "Danh mục nổi bật", offers, services, features, blocks },
  }
}

function cleanTab(value: unknown): HomeTab[] {
  const row = (value ?? {}) as Partial<HomeTab>
  const label = clip(row.label, 40)
  const href = linkPath(row.href)
  const category = clip(row.category, 80)
  if (!label || !href || !/^[a-z0-9-]+$/.test(category)) return []
  const useCase = row.useCase === "gaming" || row.useCase === "office" || row.useCase === "creator" ? row.useCase : undefined
  return [{ label, href, category, useCase }]
}

function list(value: unknown, max: number) {
  return Array.isArray(value) ? value.slice(0, max) : []
}

function clip(value: unknown, max: number) {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max)
}

function imagePath(value: unknown) {
  const image = String(value ?? "").trim()
  if (!/^\/media\/[A-Za-z0-9._/-]+$/.test(image) || image.includes("..")) return null
  if (!/\.(jpe?g|png|webp|gif)$/i.test(image)) return null
  return image
}

function linkPath(value: unknown) {
  const href = String(value ?? "").trim()
  if (href.startsWith("/") && !href.startsWith("//") && !href.includes("\\") && href.length <= 180) return href
  try {
    const url = new URL(href)
    if (url.protocol === "https:" && href.length <= 180) return href
  } catch {
    return null
  }
  return null
}
