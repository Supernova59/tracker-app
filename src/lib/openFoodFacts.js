const FIELDS = 'product_name,product_name_fr,nutriments,product_quantity_unit'

const number = (value) => {
  const n = Number(value)
  return value !== '' && value != null && Number.isFinite(n) ? n : null
}

// Convertit un produit Open Food Facts en aliment (valeurs pour 100 g/ml).
export const toFood = (product) => {
  const n = product.nutriments ?? {}
  const kj = number(n['energy-kj_100g'])
  const calories = number(n['energy-kcal_100g']) ?? (kj === null ? null : Math.round(kj / 4.184))
  return {
    name: product.product_name_fr || product.product_name || '',
    unit: product.product_quantity_unit === 'ml' ? 'ml' : 'g',
    calories: calories ?? '',
    protein: number(n.proteins_100g) ?? '',
    carbs: number(n.carbohydrates_100g) ?? '',
    fat: number(n.fat_100g) ?? '',
  }
}

// Renvoie l'aliment, ou null si le produit est inconnu. Lève une erreur sans réseau.
export const fetchProduct = async (barcode) => {
  const response = await fetch(
    `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json?fields=${FIELDS}`,
    { signal: AbortSignal.timeout(10000) },
  )
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const body = await response.json()
  return body.status === 1 && body.product ? toFood(body.product) : null
}
