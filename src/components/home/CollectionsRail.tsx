import { useRef } from 'react'
import { Link } from 'react-router'
import { gsap, useGSAP } from '../../animations/gsap.ts'
import { getCollections } from '../../services/catalog.ts'
import { Picture } from '../Picture.tsx'
import { RevealTitle } from '../Text.tsx'

/** Grand écran : défilement horizontal épinglé, avec des images qui glissent dans leur cadre. Mobile : défilement tactile natif. */
export function CollectionsRail() {
  const root = useRef<HTMLElement>(null), track = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    gsap.matchMedia().add('(min-width: 52rem) and (prefers-reduced-motion: no-preference)', () => {
      const distance = () => track.current!.scrollWidth - innerWidth
      const slide = gsap.to(track.current, { x: () => -distance(), ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: () => `+=${distance()}`, pin: true, scrub: true, invalidateOnRefresh: true, anticipatePin: 1 } })
      gsap.utils.toArray<HTMLElement>('[data-panel]').forEach((panel) => {
        gsap.fromTo(panel.querySelector('img'), { xPercent: -8 }, { xPercent: 8, ease: 'none', scrollTrigger: { trigger: panel, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true } })
        gsap.fromTo(panel.querySelector('h3'), { xPercent: 25 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: panel, containerAnimation: slide, start: 'left right', end: 'center center', scrub: true } })
      })
      // Au clavier, un lien hors champ doit amener le rail jusqu'à lui.
      const focus = (e: FocusEvent) => {
        const st = slide.scrollTrigger!, panel = (e.target as HTMLElement).closest<HTMLElement>('[data-panel]')
        if (panel && (e.target as HTMLElement).matches(':focus-visible')) scrollTo(0, st.start + Math.min(panel.offsetLeft, distance()))
      }
      const el = root.current!
      el.addEventListener('focusin', focus)
      return () => el.removeEventListener('focusin', focus)
    })
  }, { scope: root })

  return (
    <section ref={root} aria-labelledby="col" className="overflow-hidden bg-coton py-20 md:h-svh md:py-0">
      <div ref={track} className="flex h-full gap-5 md:w-max md:gap-[5vw] md:pr-[5vw] max-md:flex-col motion-reduce:md:w-full motion-reduce:md:overflow-x-auto">
        <div className="flex shrink-0 flex-col justify-center gutter md:w-[64vw]">
          <RevealTitle id="col" className="text-giant">Trois collections, une ville</RevealTitle>
          <p className="mt-6 max-w-md text-lg md:mt-10">Le marché, la lagune, la nuit. Chaque collection part d’un endroit d’Abidjan et garde sa lumière.</p>
        </div>
        <div className="flex gap-4 max-md:snap-x max-md:snap-mandatory max-md:overflow-x-auto max-md:px-5 max-md:pb-2 md:contents">
          {getCollections().map((c, i) => (
            <Link key={c.id} data-panel data-cursor="Entrer" to={`/collections#${c.id}`}
              className={`group relative block shrink-0 snap-center text-white max-md:w-[84vw] ${['md:w-[72vw] md:self-center', 'md:w-[58vw] md:self-end', 'md:w-[72vw] md:self-center'][i]}`}>
              <div className={`relative overflow-hidden rounded-[2rem] max-md:h-[68svh] ${['md:h-[78svh]', 'md:h-[86svh] md:rounded-b-none', 'md:h-[78svh]'][i]}`} style={{ background: c.color }}>
                <Picture src={`/images/scene-${c.id}.webp`} alt="" sizes="(min-width: 52rem) 80vw, 130vw" className="absolute -left-[9%] top-0 h-full w-[118%] max-w-none" />
                <span className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/60 to-transparent" />
                <span className="absolute inset-x-6 bottom-6 md:inset-x-10 md:bottom-10">
                  <h3 className="text-[clamp(2.4rem,6.4vw,7.5rem)] leading-[0.9]!">{c.name}</h3>
                  <p className="mt-3 text-lg">{c.line}</p>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
