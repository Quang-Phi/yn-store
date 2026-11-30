export type ThemeMode = "system" | "light" | "dark"

export type SiteTheme = {
  mode: ThemeMode
  primary: string
}

export const themeStorageKey = "ynstore.theme"
export const appearanceStorageKey = "ynstore.appearance"

export const defaultTheme: SiteTheme = {
  mode: "system",
  primary: "#c2312e",
}

export const primaryPresets = [
  { name: "Đỏ YN", hex: "#c2312e" },
  { name: "Cam", hex: "#ea580c" },
  { name: "Vàng đồng", hex: "#b45309" },
  { name: "Xanh lá", hex: "#0f766e" },
  { name: "Xanh dương", hex: "#1d4ed8" },
  { name: "Tím", hex: "#6d28d9" },
] as const

export function normalizeHex(input: string): string | null {
  const raw = input.trim().replace(/^#/, "")
  if (/^[0-9a-fA-F]{3}$/.test(raw)) {
    return `#${raw
      .split("")
      .map((char) => char + char)
      .join("")
      .toLowerCase()}`
  }
  if (/^[0-9a-fA-F]{6}$/.test(raw)) return `#${raw.toLowerCase()}`
  return null
}

export function parseTheme(input: unknown): SiteTheme {
  const record = input && typeof input === "object" ? (input as Record<string, unknown>) : {}
  const mode = record.mode === "light" || record.mode === "dark" || record.mode === "system" ? record.mode : defaultTheme.mode
  const primary = typeof record.primary === "string" ? normalizeHex(record.primary) : null
  return { mode, primary: primary ?? defaultTheme.primary }
}

function channel(value: number) {
  const scaled = value / 255
  return scaled <= 0.03928 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4
}

export function luminance(hex: string) {
  const normalized = normalizeHex(hex)
  if (!normalized) return 0
  const number = Number.parseInt(normalized.slice(1), 16)
  const red = channel((number >> 16) & 255)
  const green = channel((number >> 8) & 255)
  const blue = channel(number & 255)
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

function ink(hex: string) {
  return luminance(hex) > 0.2 ? "#1c140f" : "#ffffff"
}

export function brandVariables(primary: string) {
  const brand = normalizeHex(primary) ?? defaultTheme.primary
  return {
    "--brand": brand,
    "--brand-foreground": ink(brand),
  }
}

export const themeBootScript = `(function(){
  try {
    var root = document.documentElement;
    var site = null;
    var raw = localStorage.getItem("${themeStorageKey}");
    if (raw) site = JSON.parse(raw);
    var chosen = localStorage.getItem("${appearanceStorageKey}");
    var mode = chosen || (site && site.mode) || root.getAttribute("data-theme-mode") || "system";
    if (mode === "system") mode = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    root.classList.toggle("dark", mode === "dark");
    root.style.colorScheme = mode;
    var primary = (site && site.primary) || root.getAttribute("data-brand");
    if (!primary) return;
    var hex = String(primary).trim();
    if (hex.charAt(0) !== "#") hex = "#" + hex;
    if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return;
    function lin(v){ v/=255; return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4); }
    function lum(h){
      var n = parseInt(h.slice(1), 16);
      return 0.2126*lin((n>>16)&255)+0.7152*lin((n>>8)&255)+0.0722*lin(n&255);
    }
    root.style.setProperty("--brand", hex);
    root.style.setProperty("--brand-foreground", lum(hex) > 0.2 ? "#1c140f" : "#ffffff");
  } catch (e) {}
})();`
