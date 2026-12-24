import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import { gsap, MOTION, useGSAP } from '../animations/gsap.ts'
import { Picture } from '../components/Picture.tsx'
import { ProductCard } from '../components/ProductCard.tsx'
import { RevealTitle } from '../components/Text.tsx'
import { useTitle } from '../hooks/usePage.ts'
import { scrollToElement } from '../hooks/useSmoothScroll.ts'
import { getCollections, getProducts } from '../services/catalog.ts'
import type { Collection } from '../types/index.ts'

export default function Collections() {
  useTitle('Collections')
  const { hash } = useLocation()
  useEffect(() => {
    // On attend la fin du rideau et le recalcul des hauteurs avant de viser l'ancre.
    const t = setTimeout(() => { const el = hash && document.getElementById(hash.slice(1)); if (el) scrollToElement(el) }, 900)
    return () => clearTimeout(t)
  }, [hash])
  return (
    <>
      <div className="gutter pb-16 pt-36 md:pb-24 md:pt-52">
        <RevealTitle as="h1" className="text-giant md:max-w-[8em]">Le marché, la lagune, la nuit</RevealTitle>
      </div>
      {getCollections().map((c, i) => <Chapter key={c.id} c={c} flip={i % 2 === 1} />)}
    </>
  )
}

/** La grande image reste fixée et s'ouvre plein cadre ; le nom de la collection passe devant. */
function Chapter({ c, flip }: { c: Collection; flip: boolean }) {
  const root = useRef<HTMLElement>(null)
  useGSAP(() => {
    gsap.matchMedia().add(MOTION, () => {
      const st = { trigger: '[data-stage]', start: 'top 80%', end: 'bottom bottom', scrub: 0.5 }
      gsap.fromTo('[data-frame]', { clipPath: 'inset(16% 12% 16% 12% round 3rem)' }, { clipPath: 'inset(0% 0% 0% 0% round 0rem)', ease: 'none', scrollTrigger: st })
      gsap.fromTo('[data-frame] img', { scale: 1.3 }, { scale: 1, ease: 'none', scrollTrigger: st })
      gsap.fromTo('[data-name]', { xPercent: flip ? 18 : -18 }, { xPercent: 0, ease: 'none', scrollTrigger: st })
    })
  }, { scope: root })
  const items = getProducts().filter((p) => p.collection === c.id)
  return (
    <section ref={root} id={c.id} aria-labelledby={`${c.id}-t`} className="text-white" style={{ background: c.color }}>
      <div data-stage className="relative h-[180svh] motion-reduce:h-svh">
        <div className="sticky top-0 h-svh overflow-hidden">
          <div data-frame className="absolute inset-0"><Picture src={`/images/scene-${c.id}.webp`} alt={`${c.name} : ${c.line}`} sizes="(min-width: 52rem) 100vw, 180vw" className="size-full" /></div>
          <div className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-black/55 to-transparent" />
          <h2 data-name id={`${c.id}-t`} className={`absolute inset-x-0 bottom-[7svh] gutter text-[clamp(3rem,12vw,13rem)] ${flip ? 'text-right' : ''}`}>{c.name}</h2>
        </div>
      </div>
      <div className="gutter pb-24 pt-16 md:pb-40 md:pt-28">
        <p className={`max-w-2xl text-2xl leading-snug md:text-4xl md:leading-snug ${flip ? 'md:ml-auto' : ''}`}>{c.text}</p>
        <div className={`mt-16 grid gap-x-5 gap-y-12 sm:grid-cols-2 md:mt-24 [&_p]:text-white ${items.length === 5 ? 'lg:grid-cols-5' : items.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
          {items.map((p) => <ProductCard key={p.id} product={p} sizes="(min-width: 64rem) 30vw, 50vw" />)}
        </div>
      </div>
    </section>
  )
}
