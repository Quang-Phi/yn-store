import Image from "next/image"
import Link from "next/link"
import { Headset, ShieldCheck, Truck, Wrench } from "lucide-react"

import { highlightCategories, homeBlocks } from "@/data/catalog"
import { Hero } from "@/modules/yn/hero"
import { HomeBlock } from "@/modules/yn/home-block"

const offers = [
  {
    title: "Khai trương rộn ràng",
    text: "Quà tặng cho đơn PC lắp tại cửa hàng.",
    href: "/pages/huong-dan-dat-hang",
  },
  {
    title: "Miễn phí giao hàng",
    text: "Điều kiện phí ship nằm ở chính sách vận chuyển.",
    href: "/pages/chinh-sach-van-chuyen",
  },
  {
    title: "Đặt online, gọi xác nhận",
    text: "Nhân viên kiểm đơn trước khi giao.",
    href: "/pages/chinh-sach-thanh-toan",
  },
]

const services = [
  { icon: ShieldCheck, label: "Bảo hành 1 giờ", href: "/pages/chinh-sach-bao-hanh-doi-tra" },
  { icon: Wrench, label: "PC bảo hành vàng", href: "/pages/chinh-sach-bao-hanh-doi-tra" },
  { icon: Headset, label: "Miễn phí lắp đặt", href: "/pages/huong-dan-dat-hang" },
  { icon: Truck, label: "Miễn phí giao hàng", href: "/pages/chinh-sach-van-chuyen" },
]

export default function HomePage() {
  const featured = highlightCategories.slice(0, 2)
  const rest = highlightCategories.slice(2)

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 py-6">
      <Hero />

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

      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-xl font-semibold tracking-tight">Danh mục nổi bật</h2>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {featured.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group relative col-span-1 aspect-[16/10] overflow-hidden rounded-2xl lg:col-span-2"
            >
              <Image
                src={item.image}
                alt=""
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition duration-700 group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
              <span className="absolute bottom-4 left-4 text-lg font-semibold text-white">
                {item.label}
              </span>
            </Link>
          ))}
          {rest.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl"
            >
              <Image
                src={item.image}
                alt=""
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover transition duration-700 group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
              <span className="absolute bottom-3 left-3 text-sm font-semibold text-white">
                {item.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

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
