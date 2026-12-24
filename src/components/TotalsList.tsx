import { useCart } from '../store/cart.ts'
import { getProduct } from '../services/catalog.ts'
import { computeTotals } from '../services/pricing.ts'
import type { Totals } from '../types/index.ts'
import { fcfa } from '../utils/format.ts'

export function useTotals(): Totals {
  const { lines, promo } = useCart()
  return computeTotals(lines, getProduct, promo)
}
export function TotalsList({ totals: t }: { totals: Totals }) {
  return (
    <dl className="tnum space-y-2">
      <div className="flex justify-between"><dt>Sous-total</dt><dd>{fcfa(t.subtotal)}</dd></div>
      {t.discount > 0 && <div className="flex justify-between"><dt>Code AKWABA</dt><dd>−{fcfa(t.discount)}</dd></div>}
      <div className="flex justify-between"><dt>Livraison</dt><dd>{t.shipping ? fcfa(t.shipping) : 'Offerte'}</dd></div>
      <div className="flex items-baseline justify-between pt-4 font-display text-2xl font-extrabold"><dt>Total</dt><dd>{fcfa(t.total)}</dd></div>
    </dl>
  )
}
