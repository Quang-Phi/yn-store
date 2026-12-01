"use client"

import { useMemo, useState, useTransition } from "react"
import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, Eye, EyeOff, Plus, Trash2 } from "lucide-react"

import type { MenuNode } from "@/data/menu"
import { destinationLabel, menuDestinations, type MenuDestination } from "@/lib/menu-destinations"
import { saveNavigation } from "@/lib/navigation-actions"
import { Button } from "@/components/ui/button"

const levelName = ["Cấp 1", "Cấp 2", "Cấp 3"]
const childName = ["cột", "mục"]

function updateNode(nodes: MenuNode[], id: string, patch: Partial<MenuNode>): MenuNode[] {
  return nodes.map((node) => {
    if (node.id === id) return { ...node, ...patch }
    if (!node.children) return node
    return { ...node, children: updateNode(node.children, id, patch) }
  })
}

function removeNode(nodes: MenuNode[], id: string): MenuNode[] {
  return nodes
    .filter((node) => node.id !== id)
    .map((node) =>
      node.children ? { ...node, children: removeNode(node.children, id) } : node,
    )
}

function addChild(nodes: MenuNode[], parentId: string | null): MenuNode[] {
  const child: MenuNode = {
    id: `new-${crypto.randomUUID()}`,
    label: "Mục mới",
    href: "/",
  }
  if (!parentId) return [...nodes, child]
  return nodes.map((node) => {
    if (node.id === parentId) return { ...node, children: [...(node.children ?? []), child] }
    if (!node.children) return node
    return { ...node, children: addChild(node.children, parentId) }
  })
}

function moveNode(nodes: MenuNode[], id: string, direction: -1 | 1): MenuNode[] {
  const index = nodes.findIndex((node) => node.id === id)
  if (index >= 0) {
    const next = index + direction
    if (next < 0 || next >= nodes.length) return nodes
    const copy = [...nodes]
    const [item] = copy.splice(index, 1)
    copy.splice(next, 0, item)
    return copy
  }
  return nodes.map((node) =>
    node.children ? { ...node, children: moveNode(node.children, id, direction) } : node,
  )
}

function groupsOf(items: MenuDestination[]) {
  const order: string[] = []
  const map = new Map<string, MenuDestination[]>()
  for (const item of items) {
    const bucket = map.get(item.group)
    if (bucket) bucket.push(item)
    else {
      map.set(item.group, [item])
      order.push(item.group)
    }
  }
  return order.map((group) => ({ group, items: map.get(group) ?? [] }))
}

export function MenuEditor({ initial, pages = [] }: { initial: MenuNode[]; pages?: { href: string; label: string }[] }) {
  const [menu, setMenu] = useState(initial)
  const [open, setOpen] = useState<Set<string>>(new Set())
  const [message, setMessage] = useState("")
  const [pending, startTransition] = useTransition()
  const destinations = useMemo(() => menuDestinations(pages), [pages])
  const groups = useMemo(() => groupsOf(destinations), [destinations])

  function toggle(id: string) {
    setOpen((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border bg-card p-3">
        <p className="px-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Thanh menu khách đang thấy
        </p>
        <div className="mt-2 flex gap-1 overflow-x-auto">
          {menu
            .filter((node) => !node.hidden)
            .map((node) => (
              <button
                key={node.id}
                type="button"
                className="shrink-0 rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted hover:text-primary"
                onClick={() => {
                  if (!node.id) return
                  setOpen((current) => new Set(current).add(node.id as string))
                  document.getElementById(`menu-${node.id}`)?.scrollIntoView({ block: "nearest" })
                }}
              >
                {node.label}
              </button>
            ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Bấm một mục cấp 1 để sửa cột và dòng bên trong. Ẩn thì khách không thấy mục đó. Lưu ghi
          trên máy dev.
        </p>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={() => setMenu((current) => addChild(current, null))}>
            <Plus />
            Thêm cấp 1
          </Button>
          <Button
            type="button"
            disabled={pending}
            onClick={() => {
              startTransition(async () => {
                const result = await saveNavigation(menu)
                setMessage(result.message)
              })
            }}
          >
            {pending ? "Đang lưu" : "Lưu menu"}
          </Button>
        </div>
      </div>
      {message ? <p className="text-sm text-primary">{message}</p> : null}
      <ul className="space-y-2">
        {menu.map((node) => (
          <MenuRow
            key={node.id}
            node={node}
            depth={0}
            open={open}
            groups={groups}
            onToggle={toggle}
            onChange={(id, patch) => setMenu((current) => updateNode(current, id, patch))}
            onRemove={(id) => setMenu((current) => removeNode(current, id))}
            onAdd={(id) => {
              setMenu((current) => addChild(current, id))
              setOpen((current) => new Set(current).add(id))
            }}
            onMove={(id, direction) => setMenu((current) => moveNode(current, id, direction))}
          />
        ))}
      </ul>
    </div>
  )
}

function MenuRow({
  node,
  depth,
  open,
  groups,
  onToggle,
  onChange,
  onRemove,
  onAdd,
  onMove,
}: {
  node: MenuNode
  depth: number
  open: Set<string>
  groups: { group: string; items: MenuDestination[] }[]
  onToggle: (id: string) => void
  onChange: (id: string, patch: Partial<MenuNode>) => void
  onRemove: (id: string) => void
  onAdd: (id: string) => void
  onMove: (id: string, direction: -1 | 1) => void
}) {
  const id = node.id ?? node.label
  const expanded = open.has(id)
  const children = node.children ?? []
  const known = groups.some((group) => group.items.some((item) => item.href === node.href))

  return (
    <li id={depth === 0 ? `menu-${id}` : undefined} className="space-y-2">
      <div
        className={`flex flex-wrap items-center gap-2 rounded-xl border bg-card p-2 ${
          node.hidden ? "opacity-60" : ""
        }`}
      >
        {depth < 2 ? (
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-expanded={expanded}
            aria-label={expanded ? "Thu cấp con" : "Mở cấp con"}
            onClick={() => onToggle(id)}
          >
            {expanded ? <ChevronDown /> : <ChevronRight />}
          </Button>
        ) : (
          <span className="size-8 shrink-0" />
        )}
        <span className="rounded-full bg-muted px-2 py-1 text-xs font-medium">{levelName[depth]}</span>
        <input
          value={node.label}
          aria-label={`Tên ${levelName[depth]}`}
          onChange={(event) => onChange(id, { label: event.target.value })}
          className="h-8 min-w-40 flex-1 rounded-lg border bg-background px-2 text-sm font-medium"
        />
        {depth < 2 && children.length > 0 ? (
          <span className="text-xs text-muted-foreground">
            {children.length} {childName[depth]}
          </span>
        ) : null}
        <label className="sr-only" htmlFor={`page-${id}`}>
          Trang của {node.label}
        </label>
        <select
          id={`page-${id}`}
          aria-label={`Trang của ${node.label}`}
          value={node.href}
          onChange={(event) => onChange(id, { href: event.target.value })}
          className="h-8 w-44 rounded-lg border bg-background px-2 text-sm text-muted-foreground"
        >
          {known ? null : <option value={node.href}>{destinationLabel(node.href)}</option>}
          {groups.map((group) => (
            <optgroup key={group.group} label={group.group}>
              {group.items.map((item) => (
                <option key={item.href} value={item.href}>
                  {item.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label={node.hidden ? "Hiện mục" : "Ẩn mục"}
          onClick={() => onChange(id, { hidden: !node.hidden })}
        >
          {node.hidden ? <EyeOff /> : <Eye />}
        </Button>
        <Button type="button" size="icon" variant="ghost" aria-label="Đưa lên" onClick={() => onMove(id, -1)}>
          <ArrowUp />
        </Button>
        <Button type="button" size="icon" variant="ghost" aria-label="Đưa xuống" onClick={() => onMove(id, 1)}>
          <ArrowDown />
        </Button>
        {depth < 2 ? (
          <Button type="button" size="icon" variant="outline" aria-label={`Thêm ${childName[depth]}`} onClick={() => onAdd(id)}>
            <Plus />
          </Button>
        ) : null}
        <Button type="button" size="icon" variant="ghost" aria-label="Xóa mục" onClick={() => onRemove(id)}>
          <Trash2 />
        </Button>
      </div>
      {expanded && depth < 2 ? (
        <ul className="ml-4 space-y-2 border-l pl-3">
          {children.map((child) => (
            <MenuRow
              key={child.id}
              node={child}
              depth={depth + 1}
              open={open}
              groups={groups}
              onToggle={onToggle}
              onChange={onChange}
              onRemove={onRemove}
              onAdd={onAdd}
              onMove={onMove}
            />
          ))}
          {children.length === 0 ? (
            <li className="px-2 text-sm text-muted-foreground">Chưa có {childName[depth]}.</li>
          ) : null}
        </ul>
      ) : null}
    </li>
  )
}
