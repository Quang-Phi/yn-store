export const cartCookie = "yn_cart"
export const draftCookie = "yn_draft"

export type StoredCartLine = { handle: string; qty: number; selected: boolean }

export function parseCartCookie(value: string | undefined): StoredCartLine[] {
  if (!value) return []
  try {
    const text = value.trim().startsWith("[") ? value : decodeURIComponent(value)
    const parsed = JSON.parse(text) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.flatMap((item) => {
      if (!item || typeof item !== "object") return []
      const handle = (item as { handle?: unknown }).handle
      const qty = Math.round(Number((item as { qty?: unknown }).qty))
      if (typeof handle !== "string" || !/^[a-z0-9-]{3,60}$/.test(handle)) return []
      if (!Number.isFinite(qty) || qty < 1 || qty > 99) return []
      return [{ handle, qty, selected: (item as { selected?: unknown }).selected !== false }]
    }).slice(0, 30)
  } catch {
    return []
  }
}

export const cartBootScript = `(function(){try{if(document.cookie.indexOf("${cartCookie}=")!==-1)return;var raw=localStorage.getItem("ynstore.cart");if(!raw)return;document.cookie="${cartCookie}="+encodeURIComponent(raw)+"; Path=/; Max-Age=2592000; SameSite=Lax";}catch(e){}})();`
