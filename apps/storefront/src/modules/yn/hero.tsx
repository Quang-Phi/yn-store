"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"

import { heroSlides } from "@/data/catalog"
import { Button } from "@/components/ui/button"

export function Hero() {
  const [index, setIndex] = useState(0)
  const slide = heroSlides[index] ?? heroSlides[0]

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (media.matches) return
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % heroSlides.length)
    }, 6500)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <section className="relative overflow-hidden rounded-3xl bg-zinc-950 text-white shadow-[0_24px_60px_-30px_rgba(80,10,10,0.7)]">
      {heroSlides.map((item, itemIndex) => (
        <Image
          key={item.image}
          src={item.image}
          alt=""
          fill
          priority={itemIndex === 0}
          sizes="(max-width: 1280px) 100vw, 1200px"
          className={`hero-ken object-cover transition-opacity duration-700 ${
            itemIndex === index ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/55 to-black/20" />
      <div className="relative z-10 flex min-h-[420px] flex-col justify-end gap-4 p-6 sm:p-10 md:min-h-[480px] md:max-w-xl">
        <p className="text-xs font-semibold tracking-[0.18em] text-white/80 uppercase">
          {slide.kicker}
        </p>
        <h1 className="text-3xl leading-tight font-semibold text-balance sm:text-5xl">
          {slide.title}
        </h1>
        <p className="max-w-md text-sm leading-6 text-white/80">{slide.text}</p>
        <div className="flex flex-wrap items-center gap-3">
          <Button nativeButton={false} render={<Link href={slide.href} />}>
            {slide.cta}
          </Button>
          <Button
            nativeButton={false}
            variant="outline"
            className="border-white/30 bg-white/10 text-white hover:bg-white/20"
            render={<Link href="/pages/huong-dan-dat-hang" />}
          >
            Cách đặt hàng
          </Button>
        </div>
        <div className="flex items-center gap-2.5 pt-1">
          {heroSlides.map((item, itemIndex) => {
            const active = itemIndex === index
            return (
              <button
                key={item.kicker}
                type="button"
                aria-label={item.kicker}
                aria-current={active ? "true" : undefined}
                onClick={() => setIndex(itemIndex)}
                style={{
                  width: active ? 36 : 10,
                  height: 10,
                  backgroundColor: active ? "#ffffff" : "rgba(255,255,255,0.82)",
                  colorScheme: "only light",
                  forcedColorAdjust: "none",
                }}
                className="appearance-none rounded-full shadow-[0_0_0_1px_rgba(0,0,0,0.55)]"
              />
            )
          })}
        </div>
      </div>
    </section>
  )
}
