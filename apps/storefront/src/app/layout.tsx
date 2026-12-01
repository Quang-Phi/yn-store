import type { CSSProperties } from "react"
import type { Metadata } from "next"
import { Be_Vietnam_Pro } from "next/font/google"

import { cartBootScript } from "@/lib/cart-cookie"
import { brandVariables, themeBootScript } from "@/lib/theme"
import { getTheme } from "@/lib/theme-store"
import "./globals.css"

const sans = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
})

export const metadata: Metadata = {
  title: {
    default: "YN Store",
    template: "%s | YN Store",
  },
  description: "Linh kiện máy tính, PC gaming, PC đồ họa và phụ kiện.",
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const theme = await getTheme()

  return (
    <html
      lang="vi"
      data-theme-mode={theme.mode}
      data-brand={theme.primary}
      suppressHydrationWarning
      className={`${sans.variable} h-full antialiased${theme.mode === "dark" ? " dark" : ""}`}
      style={brandVariables(theme.primary) as CSSProperties}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        <script dangerouslySetInnerHTML={{ __html: cartBootScript }} />
      </head>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  )
}
