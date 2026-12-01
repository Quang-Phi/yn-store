import Link from "next/link"
import { Headset, ShieldCheck, Truck, Wrench } from "lucide-react"

import { homeBlocks } from "@/data/catalog"
import { readHeroSlides } from "@/lib/hero-store"
import { FeaturedCategories } from "@/modules/yn/featured-categories"
import { Hero } from "@/modules/yn/hero"
import { HomeBlock } from "@/modules/yn/home-block"

const offers = [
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
]

const services = [
  { icon: ShieldCheck, label: "Kiểm tra giờ đầu", href: "/pages/chinh-sach-bao-hanh-doi-tra" },
  { icon: Wrench, label: "Bảo hành lắp ráp 12 tháng", href: "/pages/chinh-sach-bao-hanh-doi-tra" },
  { icon: Headset, label: "Hỗ trợ lắp đặt", href: "/pages/huong-dan-dat-hang" },
  { icon: Truck, label: "Phí vận chuyển", href: "/pages/chinh-sach-van-chuyen" },
]

export default async function HomePage() {
  const slides = await readHeroSlides()
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 py-6">
      <Hero slides={slides} />

      <section className="grid gap-3 md:grid-cols-3">
        {offers.map((offer) => (
          <Link
            key={offer.title}
            href={offer.href}
            className="group rounded-2xl border bg-card px-5 py-4 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/40"
          >
            <p className="font-semibold group-hover:text-primary">{offer.title}</p>
            <p className="mt-1 text-sm text-muted-foreground">{offer.text}</p>
          </Link>
        ))}
      </section>

      <FeaturedCategories />

      {homeBlocks.map((block) => (
        <HomeBlock key={block.title} title={block.title} tabs={block.tabs} />
      ))}

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {services.map((service) => (
          <Link
            key={service.label}
            href={service.href}
            className="flex items-center gap-3 rounded-2xl border bg-card px-4 py-4 text-sm font-medium transition hover:border-primary/40"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
              <service.icon className="size-5" />
            </span>
            {service.label}
          </Link>
        ))}
      </section>
    </div>
  )
}
