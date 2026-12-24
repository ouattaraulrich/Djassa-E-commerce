export type Category = 'sacs' | 'accessoires' | 'son' | 'maison'
export type CollectionId = 'grand-marche' | 'lagune' | 'nuit-treichville'

export interface Color { name: string; hex: string }

export interface Product {
  id: string
  name: string
  tagline: string
  description: string
  details: string[]
  category: Category
  collection: CollectionId
  price: number // FCFA, sans décimales
  popularity: number // 0 à 100
  isNew: boolean
  colors: [Color, ...Color[]]
  sizes: string[] // vide = taille unique
  stock: number
  backdrop: string // couleur du décor photo, reprise dans l'interface
  onDark: boolean // le texte posé sur ce décor doit être clair
}

export interface Collection { id: CollectionId; name: string; line: string; text: string; color: string }

export interface CartLine { productId: string; color: string; size: string | null; quantity: number }

export interface Customer { name: string; email: string; phone: string; commune: string; address: string; note: string }

export type PaymentMethod = 'mobile-money' | 'carte' | 'livraison'

export interface Order {
  id: string
  createdAt: string
  status: 'en-attente-de-paiement'
  customer: Customer
  paymentMethod: PaymentMethod
  lines: CartLine[]
  totals: Totals
}

export interface Totals { subtotal: number; discount: number; shipping: number; total: number }
