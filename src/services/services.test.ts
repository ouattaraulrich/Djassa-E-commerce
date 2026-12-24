import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getProduct, getProducts, searchProducts } from './catalog.ts'
import { computeTotals } from './pricing.ts'
import { useCart } from '../store/cart.ts'

const line = { productId: 'montre-lagune', color: 'Lagune', size: null }

test('totaux : promotion, livraison offerte et panier vide', () => {
  const l = (productId: string, quantity: number) => ({ productId, color: 'Bissap', size: null, quantity })
  assert.deepEqual(computeTotals([], getProduct, 'AKWABA'), { subtotal: 0, discount: 0, shipping: 0, total: 0 })
  assert.deepEqual(computeTotals([l('sandales-plateau', 1)], getProduct, null), { subtotal: 78000, discount: 0, shipping: 3000, total: 81000 })
  assert.deepEqual(computeTotals([l('collier-akan', 1)], getProduct, 'AKWABA'), { subtotal: 210000, discount: 21000, shipping: 3000, total: 192000 })
  assert.equal(computeTotals([l('sac-etoile', 1)], getProduct, null).shipping, 0)
})

test('recherche sans accents, filtre et tri', () => {
  const all = getProducts()
  assert.deepEqual(searchProducts(all, 'baoule', null, 'popularite').map((p) => p.id), ['tabouret-baoule'])
  assert.equal(searchProducts(all, 'zzz', null, 'popularite').length, 0)
  const prices = searchProducts(all, '', 'maison', 'prix-asc').map((p) => p.price)
  assert.deepEqual(prices, [...prices].sort((a, b) => a - b))
})

test('panier : fusion des lignes, plafond de stock partagé, suppression', () => {
  const s = useCart.getState
  for (let i = 0; i < 7; i++) assert.ok(s().add(line))
  assert.ok(s().add({ ...line, color: 'Bissap' }))
  assert.equal(s().add(line), false) // stock : 8
  assert.equal(s().lines.length, 2)
  s().setQuantity(s().lines[0]!, 99)
  assert.equal(s().lines[0]!.quantity, 7)
  s().setQuantity(s().lines[0]!, 0)
  assert.equal(s().lines.length, 1)
  assert.equal(s().applyPromo(' akwaba '), true)
  assert.equal(s().applyPromo('nope'), false)
})
