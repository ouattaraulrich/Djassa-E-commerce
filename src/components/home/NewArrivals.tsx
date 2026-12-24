import { lazy, Suspense, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { EASE } from '../../animations/transitions.ts'
import { useInView } from '../../hooks/useInView.ts'
import { useReducedMotion } from '../../hooks/useMedia.ts'
import { getProducts, image } from '../../services/catalog.ts'
import { fcfa } from '../../utils/format.ts'
import { ButtonLink } from '../Button.tsx'
import { Swatches } from '../Swatches.tsx'

const ProductStage = lazy(() => import('../../three/ProductStage.tsx'))
const items = getProducts().filter((p) => p.isNew && p.id !== 'sac-etoile')

/** Le plateau : un objet à la fois, qu'on fait tourner. Toute la section prend la couleur de son décor. */
export function NewArrivals() {
  const root = useRef<HTMLElement>(null), { seen, visible } = useInView(root, '300px')
  const [i, setI] = useState(1), [color, setColor] = useState(0), reduced = useReducedMotion()
  const p = items[i]!
  const go = (n: number) => { setI((n + items.length) % items.length); setColor(0) }
  const round = 'grid size-14 place-items-center rounded-full border-2 border-current transition-colors duration-300 hover:bg-white hover:text-bissap'

  return (
    <section ref={root} aria-labelledby="new" className="relative overflow-hidden transition-[background-color,color] duration-700" style={{ background: p.backdrop, color: p.onDark ? '#fff' : 'var(--color-nuit)' }}>
      <div className="relative flex min-h-svh flex-col justify-between gutter pb-10 pt-24 md:pb-14 md:pt-32">
        <h2 id="new" className="max-w-[8em] text-large">Nouveau sur le plateau. <span className="whitespace-nowrap">Faites-le</span> tourner.</h2>
        <div className="h-[46svh] touch-pan-y md:absolute md:inset-y-0 md:left-[24%] md:right-0 md:h-auto" data-cursor="Tourner">
          {seen && <Suspense fallback={null}><ProductStage id={p.id} name={p.name} color={p.colors[color]!.hex} active={visible} still={reduced} fallback={<img src={image(p.id, color + 1)} alt={p.name} className="mx-auto h-full object-contain" />} /></Suspense>}
        </div>
        <div className="pointer-events-none relative flex flex-col gap-7 *:pointer-events-auto md:flex-row md:items-end md:justify-between">
          <div className="min-h-36" aria-live="polite">
            <div className="overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                <motion.h3 key={p.id} className="text-large" initial={{ y: '105%' }} animate={{ y: 0 }} exit={{ y: '-105%' }} transition={{ duration: 0.45, ease: EASE }}>{p.name}</motion.h3>
              </AnimatePresence>
            </div>
            <p className="tnum mt-2 text-lg">{p.tagline}, {fcfa(p.price)}</p>
            <div className="mt-4"><Swatches name="plateau" colors={p.colors} value={color} onChange={setColor} /></div>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" className={round} onClick={() => go(i - 1)} aria-label="Objet précédent"><Chevron className="rotate-180" /></button>
            <button type="button" className={round} onClick={() => go(i + 1)} aria-label="Objet suivant"><Chevron /></button>
            <span className="ml-3"><ButtonLink to={`/produit/${p.id}`} tone={p.onDark ? 'rose' : 'nuit'}>Voir la fiche</ButtonLink></span>
          </div>
        </div>
      </div>
    </section>
  )
}
const Chevron = ({ className = '' }) => <svg viewBox="0 0 24 24" aria-hidden className={`size-6 ${className}`}><path d="M8 4l8 8-8 8" fill="none" stroke="currentColor" strokeWidth="2.5" /></svg>
