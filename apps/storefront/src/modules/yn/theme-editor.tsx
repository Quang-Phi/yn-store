"use client"

import { useState, useTransition } from "react"

import { primaryPresets, type SiteTheme, type ThemeMode } from "@/lib/theme"
import { saveTheme } from "@/lib/theme-actions"
import { paintTheme, readAppearance, rememberTheme } from "@/modules/yn/theme-client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const modes: { id: ThemeMode; label: string; text: string }[] = [
  { id: "system", label: "Theo máy", text: "Sáng hay tối theo cài đặt của khách." },
  { id: "light", label: "Sáng", text: "Nền giấy ấm cho khách chưa tự chọn." },
  { id: "dark", label: "Tối", text: "Nền than cho khách chưa tự chọn." },
]

export function ThemeEditor({ initial }: { initial: SiteTheme }) {
  const [theme, setTheme] = useState(initial)
  const [message, setMessage] = useState("")
  const [pending, startTransition] = useTransition()

  function apply(next: SiteTheme) {
    const stored = rememberTheme(next)
    setTheme(stored)
    paintTheme(stored, readAppearance())
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section className="space-y-6 rounded-3xl border bg-card p-5">
        <div>
          <h2 className="text-lg font-semibold">Màu chính</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            Dùng cho nút mua, giá, thanh trên cùng và các điểm nhấn. Chữ trên nút tự đổi sang trắng hoặc đen để còn đọc được.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {primaryPresets.map((preset) => {
              const active = theme.primary === preset.hex
              return (
                <button
                  key={preset.hex}
                  type="button"
                  aria-pressed={active}
                  onClick={() => apply({ ...theme, primary: preset.hex })}
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm ${active ? "border-primary ring-2 ring-primary" : "hover:border-primary/40"}`}
                >
                  <span className="size-3.5 rounded-full border border-black/10" style={{ backgroundColor: preset.hex }} />
                  {preset.name}
                </button>
              )
            })}
          </div>
          <div className="mt-4 flex items-center gap-3">
            <input
              type="color"
              aria-label="Chọn màu chính"
              value={theme.primary}
              onChange={(event) => apply({ ...theme, primary: event.target.value })}
              className="size-11 cursor-pointer rounded-lg border bg-transparent p-1"
            />
            <Input
              value={theme.primary}
              spellCheck={false}
              aria-label="Mã màu"
              onChange={(event) => {
                const value = event.target.value
                setTheme((current) => ({ ...current, primary: value }))
                if (/^#[0-9a-fA-F]{6}$/.test(value)) apply({ ...theme, primary: value })
              }}
              className="max-w-36 font-mono uppercase"
            />
          </div>
        </div>

        <div>
          <h2 className="text-lg font-semibold">Giao diện mặc định</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            Dành cho khách chưa bấm nút sáng/tối trên header. Nút đó chỉ nhớ trên máy họ.
          </p>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {modes.map((mode) => {
              const active = theme.mode === mode.id
              return (
                <button
                  key={mode.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => apply({ ...theme, mode: mode.id })}
                  className={`rounded-2xl border p-3 text-left ${active ? "border-primary ring-2 ring-primary" : "hover:border-primary/40"}`}
                >
                  <span className="block text-sm font-semibold">{mode.label}</span>
                  <span className="mt-1 block text-xs leading-5 text-muted-foreground">{mode.text}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            disabled={pending}
            onClick={() => {
              startTransition(async () => {
                const result = await saveTheme(theme)
                apply(result.theme)
                setMessage(result.message)
              })
            }}
          >
            {pending ? "Đang lưu" : "Lưu giao diện"}
          </Button>
          {message ? <p className="text-sm text-primary">{message}</p> : null}
        </div>
      </section>

      <aside className="h-fit rounded-3xl border bg-card p-5">
        <p className="text-sm font-medium text-muted-foreground">Xem trước</p>
        <p className="mt-3 text-3xl font-semibold text-primary">12.990.000đ</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="rounded-full bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground">Thêm vào giỏ</span>
          <span className="rounded-full border border-primary px-3 py-1.5 text-sm font-medium text-primary">Đang xem</span>
        </div>
        <div className="mt-4 overflow-hidden rounded-2xl">
          <div className="bg-primary px-4 py-2 text-sm text-primary-foreground">Thanh đầu trang</div>
          <div className="bg-muted px-4 py-4 text-sm text-muted-foreground">Nền thẻ và chữ phụ đổi theo sáng hoặc tối.</div>
        </div>
      </aside>
    </div>
  )
}
