"use client"

import { createContext, useContext, useEffect, useState } from "react"
import { X } from "lucide-react"

import { currentAccount, logoutAccount } from "@/lib/account-session"
import { AuthPanel } from "@/modules/yn/auth-panel"

type Mode = "login" | "register"
type Viewer = { name: string }

const AuthContext = createContext<{
  openAuth: (mode: Mode) => void
  viewer: Viewer | null
  complete: (viewer: Viewer) => void
  logout: () => void
}>({
  openAuth: () => {},
  viewer: null,
  complete: () => {},
  logout: () => {},
})

export function useAuth() {
  return useContext(AuthContext)
}

const motionMs = 320

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [shown, setShown] = useState(false)
  const [mode, setMode] = useState<Mode>("login")
  const [viewer, setViewer] = useState<Viewer | null>(null)

  useEffect(() => {
    const img = new Image()
    img.src = "/media/setup.jpg"
    img.decode?.().catch(() => {})
  }, [])

  useEffect(() => {
    let cancel = false
    currentAccount().then((account) => {
      if (!cancel && account) setViewer({ name: account.name })
    }).catch(() => {})
    return () => {
      cancel = true
    }
  }, [])

  useEffect(() => {
    if (open) {
      setMounted(true)
      const frame = requestAnimationFrame(() => {
        requestAnimationFrame(() => setShown(true))
      })
      return () => cancelAnimationFrame(frame)
    }
    setShown(false)
    const timer = window.setTimeout(() => setMounted(false), motionMs)
    return () => window.clearTimeout(timer)
  }, [open])

  useEffect(() => {
    if (!mounted) return
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previous
    }
  }, [mounted])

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
        viewer,
        openAuth: (next) => {
          setMode(next)
          setOpen(true)
        },
        complete: (next) => {
          setViewer(next)
          setOpen(false)
        },
        logout: () => {
          void logoutAccount().then(() => setViewer(null))
        },
      }}
    >
      {children}
      {mounted ? (
        <div className={`auth-modal fixed inset-0 z-50 flex items-end justify-center p-3 sm:items-center sm:p-6 ${shown ? "is-in" : ""}`}>
          <button
            type="button"
            aria-label="Đóng"
            className="auth-modal-backdrop absolute inset-0 bg-black/50"
            onClick={() => setOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-title"
            className="auth-modal-card relative z-10 max-h-[92vh] w-full max-w-[860px] overflow-y-auto"
          >
            <h2 id="auth-title" className="sr-only">
              {mode === "login" ? "Đăng nhập" : "Đăng ký"}
            </h2>
            <button
              type="button"
              aria-label="Đóng hộp tài khoản"
              className="auth-close group absolute top-3 right-3 z-30 grid size-9 cursor-pointer place-items-center rounded-full bg-white/90 text-zinc-950 shadow-sm transition duration-200 hover:scale-110 hover:bg-white hover:shadow-md focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none active:scale-95"
              onClick={() => setOpen(false)}
            >
              <X className="size-4 transition duration-200 group-hover:rotate-90" />
            </button>
            <AuthPanel mode={mode} onModeChange={setMode} />
          </div>
        </div>
      ) : null}
    </AuthContext.Provider>
  )
}
