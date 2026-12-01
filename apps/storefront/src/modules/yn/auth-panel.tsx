"use client"

import { useState, type ReactNode } from "react"
import Link from "next/link"
import { Eye, EyeOff, Lock, Mail, Phone, User } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { confirmRegister, confirmReset, loginAccount, startRegister, startReset } from "@/lib/account-session"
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
  const [devCode, setDevCode] = useState("")
  const [message, setMessage] = useState("")
  const [pending, setPending] = useState(false)

  async function login() {
    setPending(true)
    const result = await loginAccount({ target, password })
    setPending(false)
    setMessage(result.message)
    if (result.ok) complete({ name: result.name })
  }

  async function requestReset() {
    setPending(true)
    const result = await startReset({ target })
    setPending(false)
    setMessage(result.message)
    if (!result.ok) return
    setChallengeId(result.challengeId)
    setDevCode(result.devCode ?? "")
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
          <p className="mt-1 text-sm text-muted-foreground">Mã gửi tới đúng email hoặc số điện thoại đã nhập.</p>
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
            <p className="text-sm text-muted-foreground">Mã cho {target}</p>
            <DevCode code={devCode} />
            <TextField label="Mã 6 số" value={code} inputMode="numeric" autoComplete="one-time-code" onChange={setCode} />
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
      <TextField label="Email hoặc số điện thoại" icon={<Mail className="size-4" />} value={target} autoComplete="username" onChange={setTarget} />
      <SecretField label="Mật khẩu" autoComplete="current-password" value={password} onChange={setPassword} />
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
  const [challengeId, setChallengeId] = useState("")
  const [devCode, setDevCode] = useState("")
  const [message, setMessage] = useState("")
  const [pending, setPending] = useState(false)

  async function send() {
    if (password !== again) return setMessage("Mật khẩu nhập lại chưa khớp.")
    if (!terms) return setMessage("Cần đồng ý điều khoản trước khi nhận mã.")
    setPending(true)
    const result = await startRegister({ name: `${lastName} ${firstName}`.trim(), target, password })
    setPending(false)
    setMessage(result.message)
    if (!result.ok) return
    setChallengeId(result.challengeId)
    setDevCode(result.devCode ?? "")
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
        <div className="mb-1 hidden md:block">
          <h2 className="text-2xl font-semibold">Nhập mã xác nhận</h2>
          <p className="mt-1 text-sm text-muted-foreground">Kiểm tra lại {target} trước khi nhập mã. Mã dùng một lần, hết hạn sau 10 phút.</p>
        </div>
        <DevCode code={devCode} />
        <TextField label="Mã 6 số" value={code} inputMode="numeric" autoComplete="one-time-code" onChange={setCode} />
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
      <TextField
        label={channel === "email" ? "Email" : "Số điện thoại"}
        icon={channel === "email" ? <Mail className="size-4" /> : <Phone className="size-4" />}
        value={target}
        type={channel === "email" ? "email" : "tel"}
        autoComplete={channel === "email" ? "email" : "tel"}
        onChange={setTarget}
      />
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
      <Button type="submit" className="h-11 w-full rounded-xl" disabled={pending}>
        Nhận mã xác nhận
      </Button>
      {message ? <p className="text-sm text-muted-foreground">{message}</p> : null}
    </form>
  )
}

function DevCode({ code }: { code: string }) {
  if (!code) return null
  return (
    <p className="rounded-xl bg-muted px-3 py-2 text-sm leading-5">
      Máy này chưa nối email hoặc SMS. Mã xác nhận: <strong className="font-semibold">{code}</strong>
    </p>
  )
}

function TextField({
  label,
  icon,
  value,
  onChange,
  type = "text",
  autoComplete,
  inputMode,
}: {
  label: string
  icon?: ReactNode
  value: string
  onChange: (value: string) => void
  type?: string
  autoComplete?: string
  inputMode?: "numeric" | "tel" | "email" | "text"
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
          onChange={(event) => onChange(event.target.value)}
          className={`h-11 rounded-xl border-transparent bg-[#f3efe9] px-3 ${icon ? "pl-10" : ""}`}
        />
      </span>
    </label>
  )
}

function SecretField({
  label,
  value,
  onChange,
  autoComplete,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  autoComplete: string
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
          onChange={(event) => onChange(event.target.value)}
          className="h-11 rounded-xl border-transparent bg-[#f3efe9] pr-11 pl-10"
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
    </label>
  )
}
