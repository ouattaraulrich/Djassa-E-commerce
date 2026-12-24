import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CartLine } from '../types/index.ts'
import { getProduct } from '../services/catalog.ts'
import { PROMO } from '../services/pricing.ts'

export const sameLine = (a: CartLine, b: Omit<CartLine, 'quantity'>) => a.productId === b.productId && a.color === b.color && a.size === b.size

interface CartState {
  lines: CartLine[]
  promo: string | null
  /** Renvoie false si le stock ne permet pas l'ajout. */
  add: (line: Omit<CartLine, 'quantity'>) => boolean
  setQuantity: (line: CartLine, quantity: number) => void
  applyPromo: (code: string) => boolean
  clearPromo: () => void
  clear: () => void
}

/** Le stock est partagé entre toutes les variantes d'un même produit. */
const room = (lines: CartLine[], line: Omit<CartLine, 'quantity'>) =>
  (getProduct(line.productId)?.stock ?? 0) - lines.filter((l) => l.productId === line.productId && !sameLine(l, line)).reduce((s, l) => s + l.quantity, 0)

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      promo: null,
      add: (line) => {
        const { lines } = get()
        const current = lines.find((l) => sameLine(l, line))
        if ((current?.quantity ?? 0) + 1 > room(lines, line)) return false
        set({ lines: current ? lines.map((l) => (l === current ? { ...l, quantity: l.quantity + 1 } : l)) : [...lines, { ...line, quantity: 1 }] })
        return true
      },
      setQuantity: (line, quantity) => set(({ lines }) => ({
        lines: quantity <= 0 ? lines.filter((l) => !sameLine(l, line)) : lines.map((l) => (sameLine(l, line) ? { ...l, quantity: Math.min(quantity, room(lines, line)) } : l)),
      })),
      applyPromo: (code) => {
        const ok = code.trim().toUpperCase() === PROMO.code
        if (ok) set({ promo: PROMO.code })
        return ok
      },
      clearPromo: () => set({ promo: null }),
      clear: () => set({ lines: [], promo: null }),
    }),
    {
      name: 'djassa-panier', version: 1,
      partialize: ({ lines, promo }) => ({ lines, promo }),
      // Un produit retiré du catalogue ne doit pas bloquer un panier enregistré.
      merge: (saved, current) => {
        const s = (saved ?? {}) as Partial<CartState>
        return { ...current, promo: s.promo ?? null, lines: (Array.isArray(s.lines) ? s.lines : []).filter((l) => getProduct(l.productId) && l.quantity > 0) }
      },
    },
  ),
)
export const useCartCount = () => useCart((s) => s.lines.reduce((n, l) => n + l.quantity, 0))
