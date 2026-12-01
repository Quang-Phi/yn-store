import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { findNews, newsPosts } from "@/data/news"

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return newsPosts.map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  return { title: findNews(slug)?.title ?? "Tin tức" }
}

export default async function NewsArticle({ params }: Props) {
  const { slug } = await params
  const post = findNews(slug)
  if (!post) notFound()
  const [year, month, day] = post.date.split("-")
  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <p className="text-sm text-muted-foreground">
        <Link href="/tin-tuc" className="hover:text-primary hover:underline">Tin tức</Link>
      </p>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight text-balance">{post.title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{day}/{month}/{year}</p>
      <div className="mt-6 space-y-4 text-sm leading-7">
        {post.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </div>
    </article>
  )
}
