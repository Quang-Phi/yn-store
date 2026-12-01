"use client"

import { createContext, useContext, useEffect, useState } from "react"
import { X } from "lucide-react"

import { AuthPanel } from "@/modules/yn/auth-panel"

type Mode = "login" | "register"

const AuthContext = createContext<{ openAuth: (mode: Mode) => void }>({
  openAuth: () => {},
})

export function useAuth() {
  return useContext(AuthContext)
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<Mode>("login")

  useEffect(() => {
    const img = new Image()
    img.src = "/media/setup.jpg"
    img.decode?.().catch(() => {})
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  return (
    <AuthContext.Provider
      value={{
        openAuth: (next) => {
          setMode(next)
          setOpen(true)
        },
      }}
    >
      {children}
      {open ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-3 sm:items-center sm:p-6">
          <button
            type="button"
            aria-label="Đóng"
            className="absolute inset-0 bg-black/50"
            onClick={() => setOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-title"
            className="relative z-10 max-h-[92vh] w-full max-w-[860px] overflow-y-auto"
          >
            <h2 id="auth-title" className="sr-only">
              {mode === "login" ? "Đăng nhập" : "Đăng ký"}
            </h2>
            <button
              type="button"
              aria-label="Đóng hộp tài khoản"
              className="absolute top-3 right-3 z-30 grid size-9 place-items-center rounded-full bg-white/90 text-zinc-950 shadow-sm"
              onClick={() => setOpen(false)}
            >
              <X className="size-4" />
            </button>
            <AuthPanel mode={mode} onModeChange={setMode} />
          </div>
        </div>
      ) : null}
    </AuthContext.Provider>
  )
}
