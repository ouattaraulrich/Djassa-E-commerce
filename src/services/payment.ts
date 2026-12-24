import type { Order, PaymentMethod } from '../types/index.ts'

export const paymentMethods: { id: PaymentMethod; name: string; hint: string }[] = [
  { id: 'mobile-money', name: 'Mobile Money', hint: 'Orange, MTN, Moov ou Wave' },
  { id: 'carte', name: 'Carte bancaire', hint: 'Visa ou Mastercard' },
  { id: 'livraison', name: 'À la livraison', hint: 'En espèces, à Abidjan' },
]

export type PaymentSession = { kind: 'redirect'; url: string } | { kind: 'not-configured' }

/** Point de branchement du prestataire : POST /payments/session doit renvoyer son URL de paiement. Aucun paiement n'est simulé. */
export async function startPayment(_order: Order): Promise<PaymentSession> {
  return { kind: 'not-configured' }
}
