"use client"

import { useState, useTransition } from "react"
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Trash2 } from "lucide-react"

import type { MenuNode } from "@/data/menu"
import { saveNavigation } from "@/lib/navigation-actions"
import { Button } from "@/components/ui/button"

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

export function MenuEditor({ initial }: { initial: MenuNode[] }) {
  const [menu, setMenu] = useState(initial)
  const [message, setMessage] = useState("")
  const [pending, startTransition] = useTransition()

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Ba cấp giống menu đang chạy: nhóm, cột, và mục lá. Ẩn thì khách không thấy, đường dẫn
          vẫn còn. Xóa thì mất khỏi menu. Lưu ghi trên máy dev; bản Medusa sau này giữ đúng các
          thao tác này.
        </p>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={() => setMenu((current) => addChild(current, null))}>
            <Plus />
            Thêm nhóm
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
            onChange={(id, patch) => setMenu((current) => updateNode(current, id, patch))}
            onRemove={(id) => setMenu((current) => removeNode(current, id))}
            onAdd={(id) => setMenu((current) => addChild(current, id))}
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
  onChange,
  onRemove,
  onAdd,
  onMove,
}: {
  node: MenuNode
  depth: number
  onChange: (id: string, patch: Partial<MenuNode>) => void
  onRemove: (id: string) => void
  onAdd: (id: string) => void
  onMove: (id: string, direction: -1 | 1) => void
}) {
  const id = node.id ?? node.label

  return (
    <li className="space-y-2" style={{ marginLeft: depth * 16 }}>
      <div
        className={`flex flex-wrap items-center gap-2 rounded-xl border bg-card p-2 ${
          node.hidden ? "opacity-60" : ""
        }`}
      >
        <input
          value={node.label}
          aria-label="Tên mục"
          onChange={(event) => onChange(id, { label: event.target.value })}
          className="h-8 min-w-36 flex-1 rounded-lg border bg-background px-2 text-sm"
        />
        <input
          value={node.href}
          aria-label="Đường dẫn"
          onChange={(event) => onChange(id, { href: event.target.value })}
          className="h-8 min-w-48 flex-[2] rounded-lg border bg-background px-2 text-sm"
        />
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
          <Button type="button" size="icon" variant="outline" aria-label="Thêm mục con" onClick={() => onAdd(id)}>
            <Plus />
          </Button>
        ) : null}
        <Button type="button" size="icon" variant="ghost" aria-label="Xóa mục" onClick={() => onRemove(id)}>
          <Trash2 />
        </Button>
      </div>
      {node.children && node.children.length > 0 ? (
        <ul className="space-y-2">
          {node.children.map((child) => (
            <MenuRow
              key={child.id}
              node={child}
              depth={depth + 1}
              onChange={onChange}
              onRemove={onRemove}
              onAdd={onAdd}
              onMove={onMove}
            />
          ))}
        </ul>
      ) : null}
    </li>
  )
}
