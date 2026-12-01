"use client"

import { useRef } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import { highlightCategories } from "@/data/catalog"

export function FeaturedCategories() {
  const featured = highlightCategories.slice(0, 2)
  const rest = highlightCategories.slice(2)

  return (
    <section>
      <div className="mb-4 flex items-end justify-between">
        <h2 className="text-xl font-semibold tracking-tight">Danh mục nổi bật</h2>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {featured.map((item, index) => (
          <FeatureTile key={item.href} item={item} index={index} large />
        ))}
        {rest.map((item, index) => (
          <FeatureTile key={item.href} item={item} index={index + featured.length} />
        ))}
      </div>
    </section>
  )
}

function FeatureTile({
  item,
  index,
  large = false,
}: {
  item: (typeof highlightCategories)[number]
  index: number
  large?: boolean
}) {
  const ref = useRef<HTMLAnchorElement>(null)

  function track(event: React.PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType !== "mouse") return
    const el = ref.current
    if (!el) return
    const box = el.getBoundingClientRect()
    el.style.setProperty("--px", String((event.clientX - box.left) / box.width))
    el.style.setProperty("--py", String((event.clientY - box.top) / box.height))
  }

  function reset() {
    const el = ref.current
    if (!el) return
    el.style.setProperty("--px", "0.5")
    el.style.setProperty("--py", "0.5")
  }

  return (
    <Link
      ref={ref}
      href={item.href}
      onPointerMove={track}
      onPointerLeave={reset}
      className={`group relative isolate overflow-hidden rounded-3xl bg-zinc-950 ${
        large ? "col-span-1 aspect-[16/10] lg:col-span-2" : "aspect-[4/3]"
      }`}
    >
      <Image
        src={item.image}
        alt=""
        fill
        sizes={large ? "(max-width: 1024px) 100vw, 50vw" : "(max-width: 1024px) 50vw, 25vw"}
        className="feature-pan object-cover"
      />
      <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/25 transition duration-500 group-hover:from-black/70" />
      <span className="feature-glow" />
      <span className="absolute top-3 left-3 font-mono text-[11px] tracking-[0.22em] text-white/75 sm:top-4 sm:left-4">
        {String(index + 1).padStart(2, "0")}
      </span>
      <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3 sm:p-5">
        <span className="min-w-0">
          <span className={`block font-semibold text-white ${large ? "text-lg sm:text-2xl" : "text-sm sm:text-base"}`}>
            {item.label}
          </span>
          <span className="mt-1 block max-h-0 overflow-hidden text-xs text-white/75 transition-all duration-500 group-hover:max-h-6">
            Xem danh mục
          </span>
        </span>
        <span className="grid size-8 shrink-0 place-items-center rounded-full border border-white/35 bg-white/10 text-white backdrop-blur-md transition duration-500 group-hover:bg-white group-hover:text-zinc-950 sm:size-9">
          <ArrowUpRight className="size-4 transition duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </span>
      <span className="absolute inset-x-4 bottom-0 h-px origin-left scale-x-0 bg-white/80 transition duration-500 group-hover:scale-x-100" />
    </Link>
  )
}
