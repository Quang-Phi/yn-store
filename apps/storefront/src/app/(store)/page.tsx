import Link from "next/link"
import { Headset, ShieldCheck, Truck, Wrench } from "lucide-react"

import { readHeroSlides } from "@/lib/hero-store"
import { readHomeContent } from "@/lib/home-store"
import type { HomeService } from "@/lib/home-content"
import { FeaturedCategories } from "@/modules/yn/featured-categories"
import { Hero } from "@/modules/yn/hero"
import { HomeBlock } from "@/modules/yn/home-block"

const serviceIcons = {
  shield: ShieldCheck,
  wrench: Wrench,
  headset: Headset,
  truck: Truck,
} satisfies Record<HomeService["icon"], typeof ShieldCheck>

export default async function HomePage() {
  const [slides, home] = await Promise.all([readHeroSlides(), readHomeContent()])
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 py-6">
      <Hero slides={slides} />

      <section className="grid gap-3 md:grid-cols-3">
        {home.offers.map((offer) => (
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

      <FeaturedCategories title={home.featureTitle} items={home.features} />

      {home.blocks.map((block) => (
        <HomeBlock key={block.title} title={block.title} tabs={block.tabs} />
      ))}

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {home.services.map((service) => {
          const Icon = serviceIcons[service.icon]
          return (
            <Link
              key={service.label}
              href={service.href}
              className="flex items-center gap-3 rounded-2xl border bg-card px-4 py-4 text-sm font-medium transition hover:border-primary/40"
            >
              <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                <Icon className="size-5" />
              </span>
              {service.label}
            </Link>
          )
        })}
      </section>
    </div>
  )
}
