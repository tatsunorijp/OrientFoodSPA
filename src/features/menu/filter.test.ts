import { test } from 'vitest'
import assert from 'node:assert/strict'
import { filterProducts } from './filter'
import { categories, products } from '../../data/catalog'

test('keeps all five categories and 18 unique products', () => {
  assert.equal(categories.length, 5)
  assert.equal(products.length, 18)
  assert.equal(new Set(products.map((p) => p.id)).size, 18)
  assert.deepEqual(
    categories.map((_, i) => filterProducts(i, '').length),
    [3, 5, 3, 3, 4],
  )
})
test('ignores accents, case and surrounding spaces in names and descriptions', () => {
  const results = filterProducts(null, ' SALMON ')
  assert.ok(results.some((p) => p.name === 'Sushi de salmón'))
  assert.ok(results.some((p) => p.id === 'mixed'))
  assert.deepEqual(filterProducts(4, 'salmon'), [])
  assert.deepEqual(
    filterProducts(1, 'rucula').map((p) => p.id),
    ['arugula'],
  )
})
