import type { Metadata } from "next"

import { CompareView } from "@/modules/yn/compare-view"

export const metadata: Metadata = { title: "So sánh sản phẩm" }

export default function ComparePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">So sánh sản phẩm</h1>
      <p className="mt-2 text-sm text-muted-foreground">Cùng loại, tối đa 3 sản phẩm.</p>
      <CompareView />
    </div>
  )
}
