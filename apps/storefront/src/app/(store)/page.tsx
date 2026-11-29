import Link from "next/link"

import { highlightCategories, homeBlocks } from "@/data/catalog"
import { HomeBlock } from "@/modules/yn/home-block"

const offers = [
  {
    title: "Khai trương rộn ràng",
    text: "Ngập tràn quà tặng cho đơn PC lắp tại cửa hàng.",
    href: "/pages/huong-dan-dat-hang",
  },
  {
    title: "Miễn phí giao hàng",
    text: "Ưu đãi phí ship cho hóa đơn đủ điều kiện. Chi tiết ở chính sách vận chuyển.",
    href: "/pages/chinh-sach-van-chuyen",
  },
  {
    title: "Mua hàng online",
    text: "Đặt trên web, nhân viên gọi xác nhận trước khi giao.",
    href: "/pages/chinh-sach-thanh-toan",
  },
]

const services = [
  ["Bảo hành 1 giờ", "/pages/chinh-sach-bao-hanh-doi-tra"],
  ["PC bảo hành vàng", "/pages/chinh-sach-bao-hanh-doi-tra"],
  ["Miễn phí lắp đặt", "/pages/huong-dan-dat-hang"],
  ["Miễn phí giao hàng", "/pages/chinh-sach-van-chuyen"],
] as const

export default function HomePage() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-8">
      <section className="grid gap-3 md:grid-cols-3">
        {offers.map((offer) => (
          <Link
            key={offer.title}
            href={offer.href}
            className="rounded-2xl bg-primary px-5 py-6 text-primary-foreground"
          >
            <p className="text-lg font-semibold">{offer.title}</p>
            <p className="mt-2 text-sm text-primary-foreground/85">{offer.text}</p>
          </Link>
        ))}
      </section>

      <section>
        <h2 className="text-xl font-semibold">Danh mục nổi bật</h2>
        <div className="mt-4 flex gap-2 overflow-x-auto pb-2 lg:grid lg:grid-cols-8 lg:overflow-visible">
          {highlightCategories.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="min-w-28 rounded-xl border px-3 py-4 text-center text-sm font-medium hover:border-primary hover:text-primary"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </section>

      {homeBlocks.map((block) => (
        <HomeBlock key={block.title} title={block.title} tabs={block.tabs} />
      ))}

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {services.map(([label, href]) => (
          <Link
            key={label}
            href={href}
            className="rounded-xl border px-4 py-5 text-sm font-medium hover:border-primary"
          >
            {label}
          </Link>
        ))}
      </section>
    </div>
  )
}
