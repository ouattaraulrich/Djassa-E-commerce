import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { ScrollTrigger } from '../animations/gsap.ts'
import { ProductCard } from '../components/ProductCard.tsx'
import { Button } from '../components/Button.tsx'
import { RevealTitle } from '../components/Text.tsx'
import { useTitle } from '../hooks/usePage.ts'
import { categories, getProducts, searchProducts, type Sort } from '../services/catalog.ts'

const sorts: { id: Sort; name: string }[] = [{ id: 'popularite', name: 'Les plus demandés' }, { id: 'prix-asc', name: 'Prix croissant' }, { id: 'prix-desc', name: 'Prix décroissant' }]
// Rythme de la grille : une grande carte, deux étroites, puis l'inverse. Six cartes par cycle, douze colonnes par rangée.
const spans = ['md:col-span-6', 'md:col-span-3', 'md:col-span-3', 'md:col-span-3', 'md:col-span-3', 'md:col-span-6']

export default function Shop() {
  useTitle('Boutique')
  // Les filtres vivent dans l'adresse : la page se partage et le bouton retour fonctionne.
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const category = categories.find((c) => c.id === params.get('categorie'))?.id ?? null
  const sort = sorts.find((s) => s.id === params.get('tri'))?.id ?? 'popularite'
  const set = (key: string, value: string | null) => setParams((p) => { if (value) p.set(key, value); else p.delete(key); return p }, { replace: key === 'q', preventScrollReset: true })
  // Le champ a son propre état : relié directement à l'adresse, il perdait des lettres sur les machines lentes.
  const [text, setText] = useState(q), sent = useRef(q)
  useEffect(() => { if (q !== sent.current) { sent.current = q; setText(q) } }, [q])
  useEffect(() => {
    if (text === q) return
    const t = setTimeout(() => { sent.current = text; set('q', text) }, 250)
    return () => clearTimeout(t)
  }, [text, params])
  const list = useMemo(() => searchProducts(getProducts(), text, category, sort), [text, category, sort])
  const chip = (on: boolean) => `rounded-full px-5 py-2.5 font-semibold transition-colors duration-300 ${on ? 'bg-bissap text-white' : 'bg-white hover:bg-rose'}`

  return (
    <div className="gutter pb-32 pt-32 md:pt-44">
      <RevealTitle as="h1" className="text-giant">Boutique</RevealTitle>
      <div className="mb-12 mt-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between" role="search">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Catégories">
          <button type="button" aria-pressed={!category} className={chip(!category)} onClick={() => set('categorie', null)}>Tout</button>
          {categories.map((c) => <button key={c.id} type="button" aria-pressed={category === c.id} className={chip(category === c.id)} onClick={() => set('categorie', c.id)}>{c.name}</button>)}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="sr-only" htmlFor="q">Rechercher un objet</label>
          <input id="q" type="search" className="field sm:w-64" placeholder="Chercher : lampe, cuir, bleu" value={text} onChange={(e) => setText(e.target.value)} />
          <label className="sr-only" htmlFor="tri">Trier</label>
          <select id="tri" className="field sm:w-56" value={sort} onChange={(e) => set('tri', e.target.value)}>{sorts.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
        </div>
      </div>
      <p role="status" className="mb-6">{list.length} objet{list.length > 1 ? 's' : ''}</p>
      {list.length ? (
        <ul className="grid gap-x-5 gap-y-12 sm:grid-cols-2 md:grid-cols-12 md:gap-y-20">
          <AnimatePresence mode="popLayout" onExitComplete={() => ScrollTrigger.refresh()}>
            {list.map((p, i) => {
              const wide = i % 6 === 0 || i % 6 === 5
              return (
                <motion.li key={p.id} layout="position" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.94 }} transition={{ duration: 0.45, ease: 'easeOut' }} className={list.length > 3 ? spans[i % 6] : 'md:col-span-4'}>
                  <ProductCard product={p} eager={i < 3} ratio={list.length > 3 ? 'aspect-4/5 md:aspect-auto md:h-[clamp(22rem,42vw,44rem)]' : undefined} sizes={wide ? '(min-width: 52rem) 48vw, 100vw' : '(min-width: 52rem) 40vw, 100vw'} />
                </motion.li>
              )
            })}
          </AnimatePresence>
        </ul>
      ) : (
        <div className="rounded-[2rem] bg-rose px-8 py-20 text-center">
          <h2 className="text-large">Rien sous ce nom</h2>
          <p className="mx-auto mb-8 mt-4 max-w-md">Essayez un mot plus court, une matière ou une couleur. Ou repartez de tout le catalogue.</p>
          <Button onClick={() => { setText(''); setParams({}) }}>Effacer les filtres</Button>
        </div>
      )}
    </div>
  )
}
