import type { Category, Collection, Product } from '../types/index.ts'
import { collections, products } from './data.ts'

// Seul point de lecture du catalogue. Pour brancher l'API : remplacer le corps par fetch(`${VITE_API_URL}/products`).
export const categories: { id: Category; name: string }[] = [
  { id: 'sacs', name: 'Sacs' }, { id: 'accessoires', name: 'Accessoires' }, { id: 'son', name: 'Son' }, { id: 'maison', name: 'Maison' },
]
export const getProducts = (): Product[] => products
export const getProduct = (id: string): Product | undefined => products.find((p) => p.id === id)
export const getCollections = (): Collection[] => collections

export type Sort = 'popularite' | 'prix-asc' | 'prix-desc'
const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

export function searchProducts(list: Product[], q: string, category: string | null, sort: Sort): Product[] {
  const words = fold(q).split(/\s+/).filter(Boolean)
  return list
    .filter((p) => !category || p.category === category)
    .filter((p) => {
      const text = fold([p.name, p.tagline, p.description, p.category, ...p.details, ...p.colors.map((c) => c.name)].join(' '))
      return words.every((w) => text.includes(w))
    })
    .sort((a, b) => (sort === 'popularite' ? b.popularity - a.popularity : sort === 'prix-asc' ? a.price - b.price : b.price - a.price))
}

export const image = (id: string, view: string | number) => `/images/${id}-${view}.webp`
export const model = (id: string) => `/models/${id}.glb`
