"use client"

import { useEffect, useState } from "react"
import { Moon, Sun } from "lucide-react"

import { Button } from "@/components/ui/button"
import { rememberAppearance } from "@/modules/yn/theme-client"

export function ThemeToggle() {
  const [dark, setDark] = useState(false)

  useEffect(() => {
    const read = () => setDark(document.documentElement.classList.contains("dark"))
    read()
    const observer = new MutationObserver(read)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
    return () => observer.disconnect()
  }, [])

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      aria-label={dark ? "Đổi sang giao diện sáng" : "Đổi sang giao diện tối"}
      onClick={() => rememberAppearance(dark ? "light" : "dark")}
    >
      {dark ? <Sun /> : <Moon />}
    </Button>
  )
}
