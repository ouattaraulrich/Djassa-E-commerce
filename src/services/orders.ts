import type { Order } from '../types/index.ts'

const KEY = 'djassa-commandes'

export function getOrder(id: string): Order | undefined {
  try { return (JSON.parse(localStorage.getItem(KEY) ?? '[]') as Order[]).find((o) => o.id === id) } catch { return undefined }
}

/** Prototype : la commande reste dans ce navigateur, en attente de paiement. À remplacer par POST /orders. */
export async function createOrder(draft: Omit<Order, 'id' | 'createdAt' | 'status'>): Promise<Order> {
  const order: Order = { ...draft, id: 'DJ-' + crypto.randomUUID().slice(0, 6).toUpperCase(), createdAt: new Date().toISOString(), status: 'en-attente-de-paiement' }
  let past: Order[] = []
  try { past = JSON.parse(localStorage.getItem(KEY) ?? '[]') } catch { /* historique illisible : on repart de zéro */ }
  localStorage.setItem(KEY, JSON.stringify([order, ...past]))
  return order
}
