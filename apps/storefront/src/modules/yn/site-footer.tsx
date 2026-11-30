import Link from "next/link"

import { shop } from "@/data/shop"

const policies = [
  ["Chính sách đổi trả và bảo hành", "/pages/chinh-sach-bao-hanh-doi-tra"],
  ["Hướng dẫn đặt hàng", "/pages/huong-dan-dat-hang"],
  ["Chính sách vận chuyển", "/pages/chinh-sach-van-chuyen"],
  ["Chính sách thanh toán", "/pages/chinh-sach-thanh-toan"],
] as const

const about = [
  ["Giới thiệu", "/pages/gioi-thieu"],
  ["Liên hệ", "/pages/thong-tin-lien-he"],
  ["Điều khoản dịch vụ", "/pages/dieu-khoan-dich-vu"],
  ["Chính sách bảo mật", "/pages/chinh-sach-bao-mat"],
  ["Xây dựng cấu hình PC", "/pc-builder"],
  ["Tra cứu đơn hàng", "/tra-cuu-don"],
  ["So sánh sản phẩm", "/so-sanh"],
  ["Quản trị menu", "/admin/menu"],
  ["Giao diện", "/admin/giao-dien"],
] as const

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-zinc-950 text-zinc-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3 text-sm">
          <p className="flex items-center gap-2 text-base font-semibold text-white">
            <span className="grid size-8 place-items-center rounded-lg bg-primary text-xs text-primary-foreground">
              YN
            </span>
            YN Store
          </p>
          <p className="leading-6 text-zinc-300">{shop.address}</p>
          <p className="text-zinc-400">Mở cửa {shop.hours}</p>
          <a className="block text-lg font-semibold text-white hover:underline" href={shop.phoneTel}>
            {shop.phoneDisplay}
          </a>
          <a className="block text-zinc-300 hover:text-white hover:underline" href={shop.emailHref}>
            {shop.email}
          </a>
        </div>
        <LinkColumn title="Chính sách" links={policies} />
        <LinkColumn title="Cửa hàng" links={about} />
        <div className="space-y-3 text-sm">
          <p className="font-semibold text-white">Vị trí cửa hàng</p>
          <div className="overflow-hidden rounded-xl border border-white/10 bg-zinc-900">
            <iframe
              title="Bản đồ YN Store"
              src={shop.mapEmbed}
              className="h-44 w-full"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <a
            className="block text-zinc-300 hover:text-white hover:underline"
            href={shop.mapLink}
            target="_blank"
            rel="noreferrer"
          >
            Chỉ đường tới cửa hàng
          </a>
          <a
            className="block text-zinc-300 hover:text-white hover:underline"
            href={shop.notice}
            target="_blank"
            rel="noreferrer"
          >
            Đã thông báo Bộ Công Thương
          </a>
          <p className="text-xs leading-5 text-zinc-500">Giá trên web là dữ liệu mẫu.</p>
        </div>
      </div>
      <div className="border-t border-white/10 pb-16">
        <div className="mx-auto max-w-7xl px-4 py-4 text-xs text-zinc-400">
          <p>© {new Date().getFullYear()} YN Store</p>
        </div>
      </div>
    </footer>
  )
}

function LinkColumn({ title, links }: { title: string; links: readonly (readonly [string, string])[] }) {
  return (
    <div className="space-y-2 text-sm">
      <p className="font-semibold text-white">{title}</p>
      {links.map(([label, href]) => (
        <Link key={href} href={href} className="block text-zinc-300 hover:text-white hover:underline">
          {label}
        </Link>
      ))}
    </div>
  )
}
