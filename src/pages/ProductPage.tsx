import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { Button } from '../components/Button.tsx'
import { Picture } from '../components/Picture.tsx'
import { ProductCard } from '../components/ProductCard.tsx'
import { Swatches } from '../components/Swatches.tsx'
import { RevealTitle } from '../components/Text.tsx'
import { useInView } from '../hooks/useInView.ts'
import { useReducedMotion } from '../hooks/useMedia.ts'
import { useTitle } from '../hooks/usePage.ts'
import { getProduct, getProducts, image } from '../services/catalog.ts'
import { FREE_SHIPPING_FROM, SHIPPING } from '../services/pricing.ts'
import { useCart } from '../store/cart.ts'
import { useUi } from '../store/ui.ts'
import type { Product } from '../types/index.ts'
import { fcfa } from '../utils/format.ts'
import NotFound from './NotFound.tsx'

const ProductStage = lazy(() => import('../three/ProductStage.tsx'))

export default function ProductPage() {
  const product = getProduct(useParams().id ?? '')
  return product ? <Sheet product={product} /> : <NotFound what="Cet objet" />
}

function Sheet({ product: p }: { product: Product }) {
  useTitle(p.name)
  const [color, setColor] = useState(0), [size, setSize] = useState<string | null>(null), [missing, setMissing] = useState(false)
  const [view, setView] = useState<'photo' | 'profil' | 'detail' | '3d'>('photo')
  const stage = useRef<HTMLDivElement>(null), { visible } = useInView(stage), reduced = useReducedMotion()
  const add = useCart((s) => s.add), notify = useUi((s) => s.notify), ready = useUi((s) => s.ready)
  const chosen = p.colors[color]!
  // Les vues « profil » et « détail » n'existent en photo que dans la première couleur ; pour les autres, la 3D prend le relais.
  const views = [{ id: 'photo', name: 'Photo', src: image(p.id, color + 1) }, ...(color === 0 ? [{ id: 'profil', name: 'Profil', src: image(p.id, 'profil') }, { id: 'detail', name: 'Détail', src: image(p.id, 'detail') }] : [])] as { id: typeof view; name: string; src: string }[]
  const current = views.find((v) => v.id === view) ?? views[0]!
  useEffect(() => { if (color !== 0) setView((v) => (v === '3d' ? v : 'photo')) }, [color])

  const buy = () => {
    if (p.sizes.length && !size) { setMissing(true); document.querySelector<HTMLElement>('input[name="taille"]')?.focus(); return }
    if (add({ productId: p.id, color: chosen.name, size })) notify(`${p.name} ajouté au panier`, true)
    else notify(`Tout le stock disponible (${p.stock}) est déjà dans votre panier`, true)
  }
  const others = getProducts().filter((o) => o.id !== p.id)
  const similar = [...others.filter((o) => o.category === p.category), ...others.filter((o) => o.collection === p.collection && o.category !== p.category)].slice(0, 3)
  const thumb = (on: boolean) => `relative size-18 shrink-0 overflow-hidden rounded-2xl outline-offset-2 md:size-20 ${on ? 'outline-3 outline-white' : ''}`

  return (
    <>
      <div className="grid md:grid-cols-[1.45fr_1fr]">
        <div ref={stage} className="relative h-[78svh] overflow-hidden md:sticky md:top-0 md:h-svh" style={{ background: p.backdrop }}>
          <AnimatePresence initial={false}>
            {view === '3d' ? (
              <motion.div key="3d" data-cursor="Tourner" className="absolute inset-0 touch-none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Suspense fallback={<p role="status" className="absolute inset-0 grid place-items-center">Chargement du modèle…</p>}>
                  <ProductStage zoom id={p.id} name={p.name} color={chosen.hex} active={visible} still={reduced} fallback={<Picture src={views[0]!.src} alt={p.name} className="absolute inset-0 size-full" />} />
                </Suspense>
              </motion.div>
            ) : (
              <motion.div key={current.src} className="absolute inset-0" initial={{ clipPath: 'inset(0% 0% 100% 0%)' }} animate={{ clipPath: 'inset(0% 0% 0% 0%)' }} exit={{ opacity: 0.99 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
                <Picture eager src={current.src} alt={`${p.name}, ${chosen.name}`} bg={p.backdrop} sizes="(min-width: 52rem) 60vw, 100vw" className="size-full" />
              </motion.div>
            )}
          </AnimatePresence>
          <div role="group" aria-label="Vues du produit" className="absolute inset-x-0 bottom-5 z-10 flex justify-center gap-3 px-4 text-nuit">
            {views.map((v) => <button key={v.id} type="button" aria-pressed={view === v.id} aria-label={v.name} onClick={() => setView(v.id)} className={thumb(view === v.id)}><Picture src={v.src} alt="" sizes="80px" bg={p.backdrop} className="size-full" /></button>)}
            <button type="button" aria-pressed={view === '3d'} onClick={() => setView('3d')} className={`${thumb(view === '3d')} bg-white font-display text-xl font-extrabold text-bissap`}>3D</button>
          </div>
        </div>

        <div className="gutter pb-20 pt-12 md:pb-28 md:pl-14 md:pt-40">
          {ready ? <RevealTitle as="h1" className="text-large">{p.name}</RevealTitle> : <h1 className="text-large opacity-0">{p.name}</h1>}
          <p className="tnum mt-5 text-2xl font-medium">{fcfa(p.price)}</p>
          <p className="mt-6 max-w-md text-lg">{p.description}</p>

          <p className="mb-3 mt-9 font-semibold">Couleur : {chosen.name}</p>
          <Swatches name="couleur" colors={p.colors} value={color} onChange={setColor} />

          {p.sizes.length > 0 && (
            <fieldset className="mt-8" aria-describedby="taille-e">
              <legend className="mb-3 font-semibold">{p.category === 'accessoires' && p.id !== 'sandales-plateau' ? 'Contenance' : 'Taille'}</legend>
              <div className="flex flex-wrap gap-2">
                {p.sizes.map((s) => (
                  <label key={s} className={`relative grid h-12 min-w-14 place-items-center rounded-full px-4 font-semibold transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 ${size === s ? 'bg-bissap text-white' : 'bg-white hover:bg-rose'}`}>
                    <input type="radio" name="taille" className="absolute inset-0 opacity-0" checked={size === s} onChange={() => { setSize(s); setMissing(false) }} />{s}
                  </label>
                ))}
              </div>
              <p id="taille-e" role="alert" className="mt-2 min-h-6 font-medium text-[#b0121a]">{missing ? 'Choisissez une option avant d’ajouter au panier.' : ''}</p>
            </fieldset>
          )}

          <div className="mt-8 max-w-md"><Button wide onClick={buy}>Ajouter au panier</Button></div>
          <p className="mt-3">{p.stock <= 10 ? `Plus que ${p.stock} en stock` : 'En stock'}</p>

          <h2 className="mt-14 text-2xl">Détails</h2>
          <ul className="mt-4 list-disc space-y-1 pl-5 marker:text-bissap">{p.details.map((d) => <li key={d}>{d}</li>)}</ul>
          <h2 className="mt-10 text-2xl">Livraison</h2>
          <p className="mt-4 max-w-md">Abidjan sous 48 h, le reste du pays sous 3 à 5 jours. {fcfa(SHIPPING)}, offerte à partir de {fcfa(FREE_SHIPPING_FROM)}. Retour possible pendant 14 jours.</p>
        </div>
      </div>

      <section aria-labelledby="sim" className="relative gutter bg-coton py-24 md:py-36">
        <RevealTitle id="sim" className="mb-12 text-large">Dans le même esprit</RevealTitle>
        <div className="grid gap-x-5 gap-y-12 md:grid-cols-3">{similar.map((s) => <ProductCard key={s.id} product={s} />)}</div>
      </section>
    </>
  )
}
