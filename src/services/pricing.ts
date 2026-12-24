import type { CartLine, Product, Totals } from '../types/index.ts'

export const PROMO = { code: 'AKWABA', rate: 0.1 }
export const FREE_SHIPPING_FROM = 200_000
export const SHIPPING = 3_000

// Affichage seulement : le serveur devra recalculer ces montants à partir de ses propres prix.
export function computeTotals(lines: CartLine[], find: (id: string) => Product | undefined, promo: string | null): Totals {
  const subtotal = lines.reduce((s, l) => s + (find(l.productId)?.price ?? 0) * l.quantity, 0)
  const discount = promo === PROMO.code ? Math.round(subtotal * PROMO.rate) : 0
  const shipping = subtotal === 0 || subtotal - discount >= FREE_SHIPPING_FROM ? 0 : SHIPPING
  return { subtotal, discount, shipping, total: subtotal - discount + shipping }
}
