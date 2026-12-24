import { useRef } from 'react'
import { gsap, useGSAP } from '../../animations/gsap.ts'
import { getProducts, searchProducts } from '../../services/catalog.ts'
import { ButtonLink } from '../Button.tsx'
import { ProductCard } from '../ProductCard.tsx'
import { RevealTitle } from '../Text.tsx'

// Le Sac Étoile a déjà toute l'ouverture de la page : on montre les suivants.
const [a, b, c, d] = searchProducts(getProducts(), '', null, 'popularite').filter((p) => p.id !== 'sac-etoile')

/** Composition asymétrique : les deux colonnes ne défilent pas à la même vitesse. */
export function Popular() {
  const root = useRef<HTMLElement>(null)
  useGSAP(() => {
    gsap.matchMedia().add('(min-width: 52rem) and (prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('[data-slow]', { y: 140 }, { y: -140, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } })
    })
  }, { scope: root })
  return (
    <section ref={root} aria-labelledby="pop" className="gutter py-24 md:py-44">
      <div className="grid gap-x-[6vw] gap-y-14 md:grid-cols-12">
        <div className="space-y-14 md:col-span-7 md:space-y-28">
          <RevealTitle id="pop" className="text-giant">Ce qui part en premier</RevealTitle>
          <ProductCard product={a!} ratio="aspect-4/5 md:aspect-square" sizes="(min-width: 52rem) 55vw, 100vw" />
          <div className="md:ml-[22%]"><ProductCard product={c!} /></div>
        </div>
        <div data-slow className="space-y-14 md:col-span-5 md:space-y-28 md:pt-[24vw]">
          <div className="md:mr-[18%]"><ProductCard product={b!} /></div>
          <ProductCard product={d!} ratio="aspect-4/5" sizes="(min-width: 52rem) 40vw, 100vw" />
          <ButtonLink to="/boutique">Voir toute la boutique</ButtonLink>
        </div>
      </div>
    </section>
  )
}
