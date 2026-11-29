import { cn } from "cn"
import {
  Box,
  CircuitBoard,
  Cpu,
  Fan,
  HardDrive,
  Headphones,
  Keyboard,
  MemoryStick,
  Monitor,
  Mouse,
  Wifi,
  Zap,
} from "lucide-react"

type Kind = "gpu" | "disk" | "ram" | "cpu" | "screen" | "fan" | "power" | "case" | "wireless" | "audio" | "mouse" | "keyboard"

function kindFor(text: string): Kind | null {
  const value = text.toLowerCase()
  if (/rtx|radeon|gddr|rdna|\brx\b|vga/.test(value)) return "gpu"
  if (/ssd|hdd|nvme|sata/.test(value)) return "disk"
  if (/ddr|\d+\s*gb/.test(value)) return "ram"
  if (/core|ryzen|nhân|lga|am4|am5|x3d|v-cache|tray|zen|arrow/.test(value)) return "cpu"
  if (/inch|hz|ips|2k|4k|ultrawide|vesa/.test(value)) return "screen"
  if (/aio|khí|quạt|fan|tản/.test(value)) return "fan"
  if (/\d+\s*w|bronze|gold|nguồn/.test(value)) return "power"
  if (/atx|itx|kính|mesh|case|riser/.test(value)) return "case"
  if (/wireless|bluetooth|wifi/.test(value)) return "wireless"
  if (/mic|7\.1|tai|soundbar|loa/.test(value)) return "audio"
  if (/dpi|chuột|silent/.test(value)) return "mouse"
  if (/tkl|cơ|phím|hotswap|rapid|full size|75%/.test(value)) return "keyboard"
  return null
}

function SpecIcon({ kind }: { kind: Kind }) {
  const className = "size-3 shrink-0"
  switch (kind) {
    case "gpu":
      return <CircuitBoard className={className} aria-hidden />
    case "disk":
      return <HardDrive className={className} aria-hidden />
    case "ram":
      return <MemoryStick className={className} aria-hidden />
    case "cpu":
      return <Cpu className={className} aria-hidden />
    case "screen":
      return <Monitor className={className} aria-hidden />
    case "fan":
      return <Fan className={className} aria-hidden />
    case "power":
      return <Zap className={className} aria-hidden />
    case "case":
      return <Box className={className} aria-hidden />
    case "wireless":
      return <Wifi className={className} aria-hidden />
    case "audio":
      return <Headphones className={className} aria-hidden />
    case "mouse":
      return <Mouse className={className} aria-hidden />
    case "keyboard":
      return <Keyboard className={className} aria-hidden />
  }
}

export function SpecChip({ text, className }: { text: string; className?: string }) {
  const kind = kindFor(text)
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground",
        className,
      )}
    >
      {kind ? <SpecIcon kind={kind} /> : null}
      {text}
    </span>
  )
}
