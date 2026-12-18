import { products } from '../../data/catalog'

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Mark}/gu, '')
}
export function filterProducts(category: number | null, query: string) {
  const term = normalize(query.trim())
  return products.filter(
    (product) =>
      (category === null || product.category === category) &&
      normalize(product.name + ' ' + product.description).includes(term),
  )
}
