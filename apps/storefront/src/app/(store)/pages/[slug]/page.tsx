import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { cmsPages } from "@/data/catalog"

type Props = { params: Promise<{ slug: string }> }

export const instant = false

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  return { title: cmsPages[slug]?.title ?? "Trang" }
}

export default async function CmsPage({ params }: Props) {
  const { slug } = await params
  const page = cmsPages[slug]
  if (!page) notFound()

  return (
    <article className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold">{page.title}</h1>
      {page.body.split(/\n\n+/).map((paragraph) => (
        <p key={paragraph.slice(0, 40)} className="mt-4 text-sm leading-7">
          {paragraph}
        </p>
      ))}
    </article>
  )
}
