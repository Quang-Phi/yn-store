"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"
import Link from "next/link"
import { ChevronDown, Eye, EyeOff, Lock, Mail, User } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { confirmRegister, confirmReset, loginAccount, startRegister, startReset } from "@/lib/account-session"
import { composeDialTarget, dialCodes, formatDial, toStoredPhone } from "@/lib/dial-codes"
import { useAuth } from "@/modules/yn/auth-provider"

type Mode = "login" | "register"

export function AuthPanel({
  mode,
  onModeChange,
}: {
  mode: Mode
  onModeChange: (mode: Mode) => void
}) {
  const register = mode === "register"

  return (
    <>
      <div className={`auth-stage ${register ? "is-register" : ""}`} style={{ height: "min(608px, calc(100dvh - 3rem))" }}>
        <div className="auth-form auth-signup">
          <RegisterFields />
        </div>
        <div className="auth-form auth-signin">
          <LoginFields />
        </div>
        <div className="auth-overlay-wrap">
          <div className="auth-overlay">
            <img src="/media/setup.jpg" alt="" className="auth-photo" fetchPriority="high" decoding="sync" />
            <div className="auth-wash" />
            <div className="auth-overlay-panel auth-overlay-left">
              <p className="text-xs font-semibold tracking-[0.18em] uppercase">YN Store</p>
              <h2 className="text-3xl font-semibold">Chào mừng trở lại</h2>
              <p className="max-w-xs text-sm leading-6 text-white/85">
                Đăng nhập để xem đơn và cấu hình PC đang dựng.
              </p>
              <button type="button" className="auth-ghost" onClick={() => onModeChange("login")}>
                Đăng nhập
              </button>
            </div>
            <div className="auth-overlay-panel auth-overlay-right">
              <p className="text-xs font-semibold tracking-[0.18em] uppercase">YN Store</p>
              <h2 className="text-3xl font-semibold">Mới ghé cửa hàng?</h2>
              <p className="max-w-xs text-sm leading-6 text-white/85">
                Tạo tài khoản để theo dõi đơn và giữ cấu hình máy.
              </p>
              <button type="button" className="auth-ghost" onClick={() => onModeChange("register")}>
                Đăng ký
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="auth-mobile overflow-hidden rounded-3xl bg-card shadow-2xl">
        <div className="relative overflow-hidden px-5 py-6 text-white">
          <img src="/media/setup.jpg" alt="" className="absolute inset-0 size-full object-cover" fetchPriority="high" decoding="sync" />
          <div className="auth-wash" />
          <div className="relative">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase">YN Store</p>
            <h2 className="mt-1 text-2xl font-semibold">
              {register ? "Tạo tài khoản" : "Đăng nhập"}
            </h2>
            <button
              type="button"
              className="auth-ghost mt-3"
              onClick={() => onModeChange(register ? "login" : "register")}
            >
              {register ? "Đã có tài khoản? Đăng nhập" : "Chưa có tài khoản? Đăng ký"}
            </button>
          </div>
        </div>
        <div className="px-5 py-5">
          {register ? (
            <div className="auth-enter">
              <RegisterFields />
            </div>
          ) : (
            <div className="auth-enter-back">
              <LoginFields />
            </div>
          )}
        </div>
      </div>
    </>
  )
}

function LoginFields() {
  const { complete, logout } = useAuth()
  const [step, setStep] = useState<"login" | "forgot" | "reset">("login")
  const [target, setTarget] = useState("")
  const [password, setPassword] = useState("")
  const [nextPassword, setNextPassword] = useState("")
  const [again, setAgain] = useState("")
  const [code, setCode] = useState("")
  const [challengeId, setChallengeId] = useState("")
  const [message, setMessage] = useState("")
  const [targetError, setTargetError] = useState("")
  const [passwordError, setPasswordError] = useState("")
  const [pending, setPending] = useState(false)

  async function login() {
    const nextTarget = loginTargetError(target)
    const nextPassword = password ? (password.length < 8 ? "Mật khẩu cần từ 8 ký tự." : "") : "Nhập mật khẩu."
    setTargetError(nextTarget)
    setPasswordError(nextPassword)
    setMessage("")
    if (nextTarget || nextPassword) return
    setPending(true)
    const result = await loginAccount({ target, password })
    setPending(false)
    if (result.ok) {
      complete({ name: result.name })
      return
    }
    if (result.message === "Email, số điện thoại hoặc mật khẩu chưa đúng.") {
      setTargetError("Email hoặc số điện thoại chưa đúng.")
      setPasswordError("Mật khẩu chưa đúng.")
      return
    }
    setMessage(result.message)
  }

  async function requestReset() {
    setPending(true)
    const result = await startReset({ target })
    setPending(false)
    if (!result.ok) return setMessage(result.message)
    setMessage("")
    setChallengeId(result.challengeId)
    setStep("reset")
  }

  async function reset() {
    if (nextPassword !== again) return setMessage("Mật khẩu nhập lại chưa khớp.")
    if (!challengeId) return setMessage("Mã không đúng hoặc đã hết hạn.")
    setPending(true)
    const result = await confirmReset({ challengeId, code, password: nextPassword })
    setPending(false)
    setMessage(result.message)
    if (!result.ok) return
    setPassword("")
    setNextPassword("")
    setAgain("")
    setCode("")
    logout()
    setStep("login")
  }

  if (step === "forgot" || step === "reset") {
    return (
      <div className="auth-fields flex h-full min-h-0 flex-col gap-3 overflow-y-auto px-6 py-8 pr-14 md:px-8">
        <div className="mb-1 hidden md:block">
          <h2 className="text-2xl font-semibold">Quên mật khẩu</h2>
          {step === "forgot" ? (
            <p className="mt-1 text-sm text-muted-foreground">Nhập email hoặc số điện thoại của tài khoản.</p>
          ) : null}
        </div>
        {step === "forgot" ? (
          <>
            <TextField label="Email hoặc số điện thoại" icon={<Mail className="size-4" />} value={target} autoComplete="username" onChange={setTarget} />
            <Button type="button" className="h-11 rounded-xl" disabled={pending} onClick={requestReset}>
              Gửi mã
            </Button>
          </>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">Mã 6 số đã gửi tới {target}. Mã có hiệu lực trong 10 phút.</p>
            <TextField label="Mã xác nhận" value={code} inputMode="numeric" autoComplete="one-time-code" onChange={setCode} />
            <SecretField label="Mật khẩu mới" autoComplete="new-password" value={nextPassword} onChange={setNextPassword} />
            <SecretField label="Nhập lại mật khẩu mới" autoComplete="new-password" value={again} onChange={setAgain} />
            <Button type="button" className="h-11 rounded-xl" disabled={pending} onClick={reset}>
              Đổi mật khẩu
            </Button>
          </>
        )}
        {message ? <p className="text-sm text-muted-foreground">{message}</p> : null}
        <button type="button" className="text-left text-sm text-primary" onClick={() => { setStep("login"); setMessage("") }}>
          Quay lại đăng nhập
        </button>
      </div>
    )
  }

  return (
    <form
      className="auth-fields flex h-full min-h-0 flex-col gap-3 overflow-y-auto px-6 py-8 pr-14 md:px-8"
      onSubmit={(event) => {
        event.preventDefault()
        void login()
      }}
    >
      <div className="mb-1 hidden md:block">
        <h2 className="text-2xl font-semibold">Đăng nhập</h2>
        <p className="mt-1 text-sm text-muted-foreground">Email hoặc số điện thoại và mật khẩu của tài khoản.</p>
      </div>
      <TextField
        label="Email hoặc số điện thoại"
        icon={<Mail className="size-4" />}
        value={target}
        autoComplete="username"
        error={targetError}
        onChange={(value) => {
          setTarget(value)
          setTargetError("")
        }}
      />
      <SecretField
        label="Mật khẩu"
        autoComplete="current-password"
        value={password}
        error={passwordError}
        onChange={(value) => {
          setPassword(value)
          setPasswordError("")
        }}
      />
      <button type="button" className="text-left text-sm text-primary" onClick={() => { setStep("forgot"); setMessage("") }}>
        Quên mật khẩu
      </button>
      <Button type="submit" className="h-11 w-full rounded-xl" disabled={pending}>
        Đăng nhập
      </Button>
      {message ? <p className="text-sm text-muted-foreground">{message}</p> : null}
    </form>
  )
}

function RegisterFields() {
  const { complete } = useAuth()
  const [step, setStep] = useState<"form" | "code">("form")
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [channel, setChannel] = useState<"email" | "phone">("email")
  const [target, setTarget] = useState("")
  const [password, setPassword] = useState("")
  const [again, setAgain] = useState("")
  const [terms, setTerms] = useState(false)
  const [code, setCode] = useState("")
  const [dial, setDial] = useState("84")
  const [sentTo, setSentTo] = useState("")
  const [challengeId, setChallengeId] = useState("")
  const [message, setMessage] = useState("")
  const [pending, setPending] = useState(false)

  async function send() {
    if (password !== again) return setMessage("Mật khẩu nhập lại chưa khớp.")
    if (!terms) return
    const destination = channel === "email" ? target.trim() : composeDialTarget(dial, target)
    setPending(true)
    const result = await startRegister({ name: `${lastName} ${firstName}`.trim(), target: destination, password })
    setPending(false)
    if (!result.ok) return setMessage(result.message)
    setMessage("")
    setSentTo(channel === "email" ? destination : formatDial(dial, target))
    setChallengeId(result.challengeId)
    setStep("code")
  }

  async function verify() {
    setPending(true)
    const result = await confirmRegister({ challengeId, code })
    setPending(false)
    setMessage(result.message)
    if (result.ok) complete({ name: result.name })
  }

  if (step === "code") {
    return (
      <div className="auth-fields flex h-full min-h-0 flex-col gap-3 overflow-y-auto px-6 py-8 pr-14 md:px-8">
        <div className="mb-1">
          <h2 className="hidden text-2xl font-semibold md:block">Nhập mã xác nhận</h2>
          <p className="text-sm text-muted-foreground md:mt-1">Mã 6 số đã gửi tới {sentTo}. Mã có hiệu lực trong 10 phút.</p>
        </div>
        <TextField label="Mã xác nhận" value={code} inputMode="numeric" autoComplete="one-time-code" onChange={setCode} />
        <Button type="button" className="h-11 rounded-xl" disabled={pending} onClick={() => void verify()}>
          Xác nhận tài khoản
        </Button>
        {message ? <p className="text-sm text-muted-foreground">{message}</p> : null}
        <button type="button" className="text-left text-sm text-primary" onClick={() => setStep("form")}>
          Sửa email hoặc số điện thoại
        </button>
      </div>
    )
  }

  return (
    <form
      className="auth-fields flex h-full min-h-0 flex-col gap-3 overflow-y-auto px-6 py-8 pr-14 md:px-8"
      onSubmit={(event) => {
        event.preventDefault()
        void send()
      }}
    >
      <div className="mb-1 hidden md:block">
        <h2 className="text-2xl font-semibold">Tạo tài khoản</h2>
        <p className="mt-1 text-sm text-muted-foreground">Tạo tài khoản YN để mua sắm nhanh hơn và tích điểm thưởng.</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <TextField label="Tên" icon={<User className="size-4" />} value={firstName} autoComplete="given-name" onChange={setFirstName} />
        <TextField label="Họ" icon={<User className="size-4" />} value={lastName} autoComplete="family-name" onChange={setLastName} />
      </div>
      <div className="flex gap-3 text-sm">
        <label className="flex items-center gap-2">
          <input type="radio" checked={channel === "email"} onChange={() => setChannel("email")} />
          Email
        </label>
        <label className="flex items-center gap-2">
          <input type="radio" checked={channel === "phone"} onChange={() => setChannel("phone")} />
          Số điện thoại
        </label>
      </div>
      {channel === "email" ? (
        <TextField
          label="Email"
          icon={<Mail className="size-4" />}
          value={target}
          type="email"
          autoComplete="email"
          onChange={setTarget}
        />
      ) : (
        <PhoneField dial={dial} national={target} onDial={setDial} onNational={setTarget} />
      )}
      <SecretField label="Mật khẩu" autoComplete="new-password" value={password} onChange={setPassword} />
      <SecretField label="Nhập lại mật khẩu" autoComplete="new-password" value={again} onChange={setAgain} />
      <label className="flex items-start gap-2 text-left text-sm leading-5">
        <input type="checkbox" checked={terms} onChange={(event) => setTerms(event.target.checked)} className="mt-1" />
        <span>
          Tôi đồng ý với{" "}
          <Link href="/pages/dieu-khoan-dich-vu" className="text-primary hover:underline">
            điều khoản sử dụng
          </Link>{" "}
          và{" "}
          <Link href="/pages/chinh-sach-bao-mat" className="text-primary hover:underline">
            chính sách bảo mật
          </Link>
          .
        </span>
      </label>
      <Button type="submit" className="h-11 w-full rounded-xl" disabled={pending || !terms}>
        Nhận mã xác nhận
      </Button>
      {message ? <p className="text-sm text-muted-foreground">{message}</p> : null}
    </form>
  )
}

function PhoneField({
  dial,
  national,
  onDial,
  onNational,
}: {
  dial: string
  national: string
  onDial: (code: string) => void
  onNational: (value: string) => void
}) {
  return (
    <label className="block text-left text-sm">
      <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Số điện thoại</span>
      <span className="flex h-11 items-center rounded-xl bg-[#f3efe9] focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30">
        <DialCode value={dial} onChange={onDial} />
        <span className="h-5 w-px bg-foreground/15" />
        <Input
          type="tel"
          value={national}
          inputMode="tel"
          autoComplete="tel-national"
          placeholder={dial === "84" ? "394 444 516" : "Số điện thoại"}
          onChange={(event) => {
            let digits = event.target.value.replace(/\D/g, "")
            if (dial !== "1") digits = digits.replace(/^0+/, "")
            onNational(digits.slice(0, 12))
          }}
          className="h-11 rounded-none border-0 bg-transparent px-3 shadow-none focus-visible:ring-0 dark:bg-transparent"
        />
      </span>
    </label>
  )
}

function DialCode({ value, onChange }: { value: string; onChange: (code: string) => void }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [box, setBox] = useState({ top: 0, left: 0, width: 240 })
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const needle = query.trim().toLowerCase().replace(/^\+/, "")
  const options = dialCodes.filter((item) => !needle || item.name.toLowerCase().includes(needle) || item.code.startsWith(needle))

  function place() {
    const rect = buttonRef.current?.getBoundingClientRect()
    if (!rect) return
    const height = 280
    const below = window.innerHeight - rect.bottom
    const openUp = below < height && rect.top > below
    setBox({
      left: rect.left,
      width: 240,
      top: openUp ? Math.max(8, rect.top - height - 6) : rect.bottom + 6,
    })
  }

  useEffect(() => {
    if (!open) return
    place()
    function onPointer(event: MouseEvent) {
      const node = event.target as Node
      if (buttonRef.current?.contains(node) || menuRef.current?.contains(node)) return
      setOpen(false)
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false)
    }
    document.addEventListener("mousedown", onPointer)
    document.addEventListener("keydown", onKey)
    window.addEventListener("resize", place)
    window.addEventListener("scroll", place, true)
    return () => {
      document.removeEventListener("mousedown", onPointer)
      document.removeEventListener("keydown", onKey)
      window.removeEventListener("resize", place)
      window.removeEventListener("scroll", place, true)
    }
  }, [open])

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="flex h-full shrink-0 items-center gap-1 pr-2 pl-3 text-sm font-medium"
        aria-label="Mã quốc gia"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => {
          setQuery("")
          setOpen((current) => !current)
        }}
      >
        +{value}
        <ChevronDown className="size-3.5 text-muted-foreground" />
      </button>
      {open
        ? createPortal(
            <div
              ref={menuRef}
              className="fixed z-[80] overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-lg"
              style={{ top: box.top, left: box.left, width: box.width }}
            >
              <div className="border-b p-2">
                <Input
                  value={query}
                  autoFocus
                  placeholder="Tìm quốc gia hoặc mã"
                  onChange={(event) => setQuery(event.target.value)}
                  className="h-9"
                />
              </div>
              <div role="listbox" aria-label="Mã quốc gia" className="max-h-60 overflow-y-auto p-1">
                {options.length === 0 ? <p className="px-2 py-3 text-sm text-muted-foreground">Không có mã khớp.</p> : null}
                {options.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    role="option"
                    aria-selected={item.code === value}
                    className={`flex w-full items-center justify-between rounded-lg px-2 py-2 text-left text-sm hover:bg-muted ${item.code === value ? "bg-muted font-medium" : ""}`}
                    onClick={() => {
                      onChange(item.code)
                      setOpen(false)
                    }}
                  >
                    <span>{item.name}</span>
                    <span className="text-muted-foreground">+{item.code}</span>
                  </button>
                ))}
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  )
}

function loginTargetError(value: string) {
  const text = value.trim()
  if (!text) return "Nhập email hoặc số điện thoại."
  if (text.includes("@")) return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text) ? "" : "Email chưa đúng định dạng."
  return toStoredPhone(text) ? "" : "Số điện thoại chưa đúng."
}

function TextField({
  label,
  icon,
  value,
  onChange,
  type = "text",
  autoComplete,
  inputMode,
  error,
}: {
  label: string
  icon?: ReactNode
  value: string
  onChange: (value: string) => void
  type?: string
  autoComplete?: string
  inputMode?: "numeric" | "tel" | "email" | "text"
  error?: string
}) {
  return (
    <label className="block text-left text-sm">
      <span className="mb-1.5 block text-xs font-medium text-muted-foreground">{label}</span>
      <span className="relative block">
        {icon ? <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground">{icon}</span> : null}
        <Input
          type={type}
          value={value}
          autoComplete={autoComplete}
          inputMode={inputMode}
          aria-invalid={error ? true : undefined}
          onChange={(event) => onChange(event.target.value)}
          className={`h-11 rounded-xl bg-[#f3efe9] px-3 ${icon ? "pl-10" : ""} ${error ? "border-destructive" : "border-transparent"}`}
        />
      </span>
      {error ? <span className="mt-1.5 block text-xs text-destructive">{error}</span> : null}
    </label>
  )
}

function SecretField({
  label,
  value,
  onChange,
  autoComplete,
  error,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  autoComplete: string
  error?: string
}) {
  const [visible, setVisible] = useState(false)
  return (
    <label className="block text-left text-sm">
      <span className="mb-1.5 block text-xs font-medium text-muted-foreground">{label}</span>
      <span className="relative block">
        <Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type={visible ? "text" : "password"}
          value={value}
          autoComplete={autoComplete}
          aria-invalid={error ? true : undefined}
          onChange={(event) => onChange(event.target.value)}
          className={`h-11 rounded-xl bg-[#f3efe9] pr-11 pl-10 ${error ? "border-destructive" : "border-transparent"}`}
        />
        <button
          type="button"
          className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center text-muted-foreground"
          aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </span>
      {error ? <span className="mt-1.5 block text-xs text-destructive">{error}</span> : null}
    </label>
  )
}
