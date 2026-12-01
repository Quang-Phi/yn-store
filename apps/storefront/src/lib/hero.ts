export type HeroSlide = {
  kicker: string
  title: string
  text: string
  image: string
  href: string
  cta: string
  guideLabel: string
  guideHref: string
}

export const seedHeroSlides: HeroSlide[] = [
  {
    image: "/media/setup.jpg",
    kicker: "PC lắp sẵn",
    title: "Máy chiến, cấu hình ghi rõ từng món",
    text: "Gaming, văn phòng và đồ họa. Nhân viên gọi xác nhận trước khi giao.",
    href: "/categories/pc-ynstore",
    cta: "Xem PC YNStore",
    guideLabel: "Cách đặt hàng",
    guideHref: "/pages/huong-dan-dat-hang",
  },
  {
    image: "/media/pc-b.jpg",
    kicker: "Tự dựng máy",
    title: "Chọn linh kiện theo từng vị trí",
    text: "CPU, main, RAM, VGA và phần còn lại. Trang dựng máy báo socket, RAM và nguồn trước khi cho vào giỏ.",
    href: "/pc-builder",
    cta: "Mở trình dựng PC",
    guideLabel: "Cách đặt hàng",
    guideHref: "/pages/huong-dan-dat-hang",
  },
  {
    image: "/media/gpu-a.jpg",
    kicker: "Linh kiện",
    title: "VGA, CPU và màn hình đang có hàng mẫu",
    text: "Giá niêm yết trên từng sản phẩm. Hết hàng thì nút mua tắt.",
    href: "/categories/vga-card-do-hoa",
    cta: "Xem card đồ họa",
    guideLabel: "Cách đặt hàng",
    guideHref: "/pages/huong-dan-dat-hang",
  },
]

const maxSlides = 6

export function blankHeroSlide(image = "/media/setup.jpg"): HeroSlide {
  return {
    image,
    kicker: "Khuyến mãi",
    title: "Tiêu đề banner",
    text: "Mô tả ngắn cho đợt bán này.",
    href: "/",
    cta: "Xem ngay",
    guideLabel: "Cách đặt hàng",
    guideHref: "/pages/huong-dan-dat-hang",
  }
}

export function sanitizeHeroSlides(input: unknown): { ok: true; slides: HeroSlide[] } | { ok: false; message: string } {
  if (!Array.isArray(input) || input.length === 0) {
    return { ok: false, message: "Cần ít nhất một banner." }
  }
  if (input.length > maxSlides) {
    return { ok: false, message: `Tối đa ${maxSlides} banner.` }
  }
  const slides: HeroSlide[] = []
  for (const item of input) {
    const raw = (item ?? {}) as Partial<HeroSlide>
    const image = imagePath(raw.image)
    const href = linkPath(raw.href)
    const guideLabel = clip(raw.guideLabel, 32)
    const guideHref = linkPath(raw.guideHref)
    const slide: HeroSlide = {
      kicker: clip(raw.kicker, 32),
      title: clip(raw.title, 80),
      text: clip(raw.text, 180),
      image: image ?? "",
      href: href ?? "",
      cta: clip(raw.cta, 32),
      guideLabel,
      guideHref: guideHref ?? "",
    }
    if (!slide.kicker || !slide.title || !slide.text || !slide.cta) {
      return { ok: false, message: "Mỗi banner cần nhãn, tiêu đề, mô tả và chữ nút chính." }
    }
    if (!image) return { ok: false, message: "Ảnh banner phải nằm trong thư viện hình của cửa hàng." }
    if (!href) return { ok: false, message: "Đường dẫn nút chính phải là trang trong cửa hàng hoặc liên kết https." }
    if (guideLabel && !guideHref) return { ok: false, message: "Nút phụ cần đường dẫn hợp lệ." }
    slides.push(slide)
  }
  return { ok: true, slides }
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
