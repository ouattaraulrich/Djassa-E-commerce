import { useRef } from 'react'
import { Link } from 'react-router'
import { gsap, useGSAP } from '../animations/gsap.ts'
import { useFinePointer, useReducedMotion } from '../hooks/useMedia.ts'
import { image } from '../services/catalog.ts'
import type { Product } from '../types/index.ts'
import { fcfa } from '../utils/format.ts'
import { Picture } from './Picture.tsx'

/** La carte s'incline vers la souris et montre l'autre profil de l'objet. */
export function ProductCard({ product: p, ratio = 'aspect-4/5', sizes = '(min-width: 52rem) 33vw, 100vw', eager = false }: { product: Product; ratio?: string; sizes?: string; eager?: boolean }) {
  const ref = useRef<HTMLAnchorElement>(null)
  const fine = useFinePointer(), reduced = useReducedMotion(), tilt = fine && !reduced
  useGSAP((_, safe) => {
    const el = ref.current
    if (!tilt || !el || !safe) return
    const plate = el.querySelector('[data-plate]')
    const move = safe((e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      gsap.to(plate, { rotateY: ((e.clientX - r.left) / r.width - 0.5) * 9, rotateX: (0.5 - (e.clientY - r.top) / r.height) * 7, duration: 0.6, ease: 'power3', overwrite: true })
    })
    const leave = safe(() => { gsap.to(plate, { rotateX: 0, rotateY: 0, duration: 0.9, ease: 'power3', overwrite: true }) })
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', leave)
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave) }
  }, { dependencies: [tilt], scope: ref })

  return (
    <Link ref={ref} to={`/produit/${p.id}`} data-cursor="Voir" className="group block perspective-[1100px]">
      <div data-plate className={`relative overflow-hidden rounded-[1.75rem] ${ratio}`} style={{ background: p.backdrop }}>
        <Picture src={image(p.id, 1)} alt={p.name} sizes={sizes} bg={p.backdrop} eager={eager} className="absolute inset-0 size-full transition-transform duration-1000 ease-out group-hover:scale-105" />
        {tilt && <Picture src={image(p.id, 'profil')} alt="" sizes={sizes} bg={p.backdrop} className="absolute inset-0 size-full opacity-0 transition-[opacity,scale] duration-700 ease-out scale-110 group-hover:scale-105 group-hover:opacity-100 group-focus-visible:opacity-100" />}
        {p.isNew && <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-sm font-semibold text-bissap">Nouveau</span>}
      </div>
      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="text-xl">{p.name}</h3>
        <p className="tnum shrink-0 font-medium">{fcfa(p.price)}</p>
      </div>
      <p className="text-nuit/75">{p.tagline}</p>
    </Link>
  )
}
