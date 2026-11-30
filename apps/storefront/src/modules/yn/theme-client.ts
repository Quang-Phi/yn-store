"use client"

import {
  appearanceStorageKey,
  brandVariables,
  normalizeHex,
  parseTheme,
  themeStorageKey,
  type SiteTheme,
  type ThemeMode,
} from "@/lib/theme"

export function readStoredTheme(): SiteTheme | null {
  try {
    const raw = localStorage.getItem(themeStorageKey)
    return raw ? parseTheme(JSON.parse(raw)) : null
  } catch {
    return null
  }
}

export function readAppearance(): Exclude<ThemeMode, "system"> | null {
  const value = localStorage.getItem(appearanceStorageKey)
  return value === "light" || value === "dark" ? value : null
}

export function resolvedMode(mode: ThemeMode): Exclude<ThemeMode, "system"> {
  if (mode === "system") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
  }
  return mode
}

export function paintTheme(theme: SiteTheme, appearance: Exclude<ThemeMode, "system"> | null) {
  const mode = resolvedMode(appearance ?? theme.mode)
  const root = document.documentElement
  root.classList.toggle("dark", mode === "dark")
  root.style.colorScheme = mode
  const primary = normalizeHex(theme.primary)
  if (!primary) return mode
  for (const [key, value] of Object.entries(brandVariables(primary))) {
    root.style.setProperty(key, value)
  }
  return mode
}

export function rememberTheme(theme: SiteTheme) {
  const stored = parseTheme(theme)
  localStorage.setItem(themeStorageKey, JSON.stringify(stored))
  return stored
}

export function rememberAppearance(mode: Exclude<ThemeMode, "system">) {
  localStorage.setItem(appearanceStorageKey, mode)
  const theme = readStoredTheme()
  const rootMode = document.documentElement.getAttribute("data-theme-mode")
  const fallback = parseTheme({ mode: rootMode, primary: document.documentElement.getAttribute("data-brand") })
  return paintTheme(theme ?? fallback, mode)
}
