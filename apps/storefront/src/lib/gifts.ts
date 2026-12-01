import type { SampleProduct } from "@/data/catalog"

export function giftLabel(product: Pick<SampleProduct, "category" | "price">) {
  if (product.price == null) return null
  if (product.category === "pc-ynstore") return "Lắp ráp và cài đặt hệ điều hành khi khách yêu cầu"
  if (product.category === "monitor" && product.price >= 4_000_000) return "Cáp HDMI"
  if ((product.category === "keyboard" || product.category === "mouse") && product.price >= 500_000) return "Túi phụ kiện"
  return null
}
