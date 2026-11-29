import type { MenuNode } from "@/data/menu"

const maxNodes = 250
const maxDepth = 3
const relativeHref = /^\/(?!\/)[A-Za-z0-9\-._~%/?#=&]*$/
const absoluteHref = /^https:\/\/[^\s]{1,180}$/

export function visibleMenu(nodes: MenuNode[]): MenuNode[] {
  return nodes
    .filter((node) => !node.hidden)
    .map((node) => ({
      ...node,
      children: node.children ? visibleMenu(node.children) : undefined,
    }))
}

export function sanitizeMenu(input: unknown): MenuNode[] {
  let count = 0

  function walk(value: unknown, depth: number): MenuNode | null {
    if (count >= maxNodes || depth > maxDepth || !value || typeof value !== "object") return null
    const raw = value as Record<string, unknown>
    const label = typeof raw.label === "string" ? raw.label.trim() : ""
    const href = typeof raw.href === "string" ? raw.href.trim() : ""
    if (!label || label.length > 80) return null
    if (!relativeHref.test(href) && !absoluteHref.test(href)) return null
    count += 1
    const children = Array.isArray(raw.children)
      ? raw.children.map((child) => walk(child, depth + 1)).filter((child) => child !== null)
      : undefined
    return {
      id: typeof raw.id === "string" && raw.id.length <= 40 ? raw.id : undefined,
      label,
      href,
      hidden: raw.hidden === true,
      children: children && children.length > 0 ? children : undefined,
    }
  }

  if (!Array.isArray(input)) return []
  return input.map((node) => walk(node, 1)).filter((node) => node !== null)
}

export function ensureMenuIds(nodes: MenuNode[], prefix = "m"): MenuNode[] {
  return nodes.map((node, index) => {
    const id = node.id || `${prefix}-${index}`
    return {
      ...node,
      id,
      children: node.children ? ensureMenuIds(node.children, id) : undefined,
    }
  })
}
