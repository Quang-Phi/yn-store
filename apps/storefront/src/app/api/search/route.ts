import { categoryName, searchProducts } from "@/lib/catalog"

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.slice(0, 80) ?? ""
  const items = searchProducts(query)
    .filter((product) => !product.hidden)
    .slice(0, 6)
    .map((product) => ({
      handle: product.handle,
      name: product.name,
      price: product.price,
      image: product.image,
      category: categoryName(product.category),
    }))
  return Response.json({ items })
}
