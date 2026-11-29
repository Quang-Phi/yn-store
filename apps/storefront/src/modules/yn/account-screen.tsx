"use client"

import { useState } from "react"

import { AuthPanel } from "@/modules/yn/auth-panel"

export function AccountScreen({ initial }: { initial: "login" | "register" }) {
  const [mode, setMode] = useState(initial)

  function change(next: "login" | "register") {
    setMode(next)
    const href = next === "login" ? "/accounts/login" : "/accounts/register"
    window.history.replaceState(null, "", href)
  }

  return (
    <div className="mx-auto max-w-[860px] px-4 py-10">
      <h1 className="sr-only">{mode === "login" ? "Đăng nhập" : "Đăng ký"}</h1>
      <AuthPanel mode={mode} onModeChange={change} />
    </div>
  )
}
