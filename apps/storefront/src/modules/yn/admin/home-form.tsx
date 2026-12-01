"use client"

import { useState, useTransition, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { saveHomeContent } from "@/lib/home-actions"
import type { HomeBlockContent, HomeContent, HomeFeature, HomeOffer, HomeService } from "@/lib/home-content"
import type { HomeTab } from "@/data/catalog"

const field = "mt-1 h-9 w-full rounded-lg border bg-background px-2 text-sm"
const area = "mt-1 w-full rounded-lg border bg-background px-2 py-2 text-sm"

export function HomeForm({
  initial,
  media,
  categories,
}: {
  initial: HomeContent
  media: string[]
  categories: { slug: string; label: string }[]
}) {
  const [content, setContent] = useState(initial)
  const [message, setMessage] = useState("")
  const [pending, startTransition] = useTransition()
  const images = media.length > 0 ? media : ["/media/setup.jpg"]

  return (
    <form
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault()
        startTransition(async () => {
          const result = await saveHomeContent(content)
          setMessage(result.message)
        })
      }}
    >
      <Section title="Thẻ giới thiệu">
        {content.offers.map((offer, index) => (
          <div key={index} className="grid gap-3 rounded-xl border p-3 md:grid-cols-3">
            <label className="block text-sm">
              Tiêu đề
              <input value={offer.title} onChange={(event) => setOffer(index, { title: event.target.value })} className={field} />
            </label>
            <label className="block text-sm">
              Nội dung
              <textarea value={offer.text} rows={2} onChange={(event) => setOffer(index, { text: event.target.value })} className={area} />
            </label>
            <label className="block text-sm">
              Đường dẫn
              <input value={offer.href} onChange={(event) => setOffer(index, { href: event.target.value })} className={field} />
            </label>
          </div>
        ))}
      </Section>

      <Section title="Dòng dịch vụ">
        {content.services.map((service, index) => (
          <div key={index} className="grid gap-3 rounded-xl border p-3 md:grid-cols-3">
            <label className="block text-sm">
              Biểu tượng
              <select value={service.icon} onChange={(event) => setService(index, { icon: event.target.value as HomeService["icon"] })} className={field}>
                <option value="shield">Khiên</option>
                <option value="wrench">Cờ lê</option>
                <option value="headset">Tai nghe</option>
                <option value="truck">Xe giao</option>
              </select>
            </label>
            <label className="block text-sm">
              Chữ
              <input value={service.label} onChange={(event) => setService(index, { label: event.target.value })} className={field} />
            </label>
            <label className="block text-sm">
              Đường dẫn
              <input value={service.href} onChange={(event) => setService(index, { href: event.target.value })} className={field} />
            </label>
          </div>
        ))}
      </Section>

      <Section title="Danh mục nổi bật">
        <label className="block max-w-md text-sm">
          Tiêu đề khối
          <input value={content.featureTitle} onChange={(event) => setContent({ ...content, featureTitle: event.target.value })} className={field} />
        </label>
        {content.features.map((feature, index) => (
          <div key={index} className="grid gap-3 rounded-xl border p-3 md:grid-cols-[120px_1fr_1fr_1fr]">
            <img src={feature.image} alt="" className="h-16 w-full rounded-lg object-cover" />
            <label className="block text-sm">
              Tên
              <input value={feature.label} onChange={(event) => setFeature(index, { label: event.target.value })} className={field} />
            </label>
            <label className="block text-sm">
              Đường dẫn
              <input value={feature.href} onChange={(event) => setFeature(index, { href: event.target.value })} className={field} />
            </label>
            <label className="block text-sm">
              Hình
              <select value={feature.image} onChange={(event) => setFeature(index, { image: event.target.value })} className={field}>
                {images.includes(feature.image) ? null : <option value={feature.image}>{feature.image}</option>}
                {images.map((image) => (
                  <option key={image} value={image}>
                    {image.replace("/media/", "")}
                  </option>
                ))}
              </select>
            </label>
          </div>
        ))}
      </Section>

      <Section title="Khối sản phẩm">
        {content.blocks.map((block, index) => (
          <div key={index} className="space-y-3 rounded-xl border p-3">
            <label className="block max-w-md text-sm">
              Tiêu đề khối
              <input
                value={block.title}
                onChange={(event) => setBlock(index, { ...block, title: event.target.value })}
                className={field}
              />
            </label>
            {block.tabs.map((tab, tabIndex) => (
              <div key={tabIndex} className="grid gap-2 md:grid-cols-4">
                <input value={tab.label} aria-label="Tên tab" onChange={(event) => setTab(index, tabIndex, { label: event.target.value })} className={field} />
                <input value={tab.href} aria-label="Đường dẫn tab" onChange={(event) => setTab(index, tabIndex, { href: event.target.value })} className={field} />
                <select value={tab.category} aria-label="Nhóm hàng" onChange={(event) => setTab(index, tabIndex, { category: event.target.value })} className={field}>
                  {categories.some((item) => item.slug === tab.category) ? null : <option value={tab.category}>{tab.category}</option>}
                  {categories.map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {item.label}
                    </option>
                  ))}
                </select>
                <select
                  value={tab.useCase ?? ""}
                  aria-label="Nhu cầu"
                  onChange={(event) => setTab(index, tabIndex, { useCase: event.target.value ? (event.target.value as HomeTab["useCase"]) : undefined })}
                  className={field}
                >
                  <option value="">Mọi nhu cầu</option>
                  <option value="gaming">Gaming</option>
                  <option value="office">Văn phòng</option>
                  <option value="creator">Đồ họa</option>
                </select>
              </div>
            ))}
          </div>
        ))}
      </Section>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Đang lưu" : "Lưu trang chủ"}
        </Button>
        {message ? <p className="text-sm text-primary">{message}</p> : null}
      </div>
    </form>
  )

  function setOffer(index: number, patch: Partial<HomeOffer>) {
    setContent((current) => ({ ...current, offers: current.offers.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)) }))
  }

  function setService(index: number, patch: Partial<HomeService>) {
    setContent((current) => ({ ...current, services: current.services.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)) }))
  }

  function setFeature(index: number, patch: Partial<HomeFeature>) {
    setContent((current) => ({ ...current, features: current.features.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)) }))
  }

  function setBlock(index: number, block: HomeBlockContent) {
    setContent((current) => ({ ...current, blocks: current.blocks.map((item, itemIndex) => (itemIndex === index ? block : item)) }))
  }

  function setTab(blockIndex: number, tabIndex: number, patch: Partial<HomeTab>) {
    setContent((current) => ({
      ...current,
      blocks: current.blocks.map((block, index) =>
        index === blockIndex
          ? { ...block, tabs: block.tabs.map((tab, itemIndex) => (itemIndex === tabIndex ? { ...tab, ...patch } : tab)) }
          : block,
      ),
    }))
  }
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  )
}
