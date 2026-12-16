export type Product = { name: string; brand: string; quantity: string; image: string }

export const isProductCode = (value: string) => /^\d{8,14}$/.test(value)

export async function findProduct(code: string): Promise<Product | null> {
  const abort = new AbortController()
  const timer = setTimeout(() => abort.abort(), 8000)
  try {
    const response = await fetch(
      `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=product_name,brands,quantity,image_front_small_url`,
      { signal: abort.signal, headers: { 'User-Agent': 'GlobalQR' } }
    )
    if (response.status === 404) return null
    if (!response.ok) throw new Error(`Open Food Facts answered ${response.status}`)
    const { product } = await response.json()
    if (!product?.product_name) return null
    const image = String(product.image_front_small_url ?? '')
    return {
      name: String(product.product_name),
      brand: String(product.brands ?? ''),
      quantity: String(product.quantity ?? ''),
      image: image.startsWith('https://') ? image : '',
    }
  } finally {
    clearTimeout(timer)
  }
}
