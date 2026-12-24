import { lazy, Suspense, useRef, useState } from 'react'
import { gsap, MOTION, useGSAP } from '../../animations/gsap.ts'
import { useInView } from '../../hooks/useInView.ts'
import { useReducedMotion } from '../../hooks/useMedia.ts'
import { getProduct } from '../../services/catalog.ts'
import { useUi } from '../../store/ui.ts'
import { heroStart, type HeroPose } from '../../three/pose.ts'
import { fcfa } from '../../utils/format.ts'
import { ButtonLink } from '../Button.tsx'
import { ElasticWord } from '../ElasticWord.tsx'
import { Swatches } from '../Swatches.tsx'

const HeroScene = lazy(() => import('../../three/HeroScene.tsx'))
const bag = getProduct('sac-etoile')!

export function Hero({ onReady }: { onReady: () => void }) {
  const root = useRef<HTMLElement>(null), pose = useRef<HeroPose>({ ...heroStart })
  const { visible } = useInView(root), reduced = useReducedMotion(), ready = useUi((s) => s.ready)
  const [color, setColor] = useState(0)

  useGSAP(() => {
    if (!ready) return
    gsap.matchMedia().add(MOTION, () => { gsap.from('[data-in]', { y: 40, autoAlpha: 0, duration: 1, stagger: 0.1, ease: 'power3.out' }) })
  }, { dependencies: [ready], scope: root })

  useGSAP(() => {
    gsap.matchMedia().add(MOTION, () => {
      pose.current = { ...heroStart }
      const p = pose.current
      const tl = gsap.timeline({ defaults: { ease: 'power2.inOut', duration: 1 }, scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.6 } })
      // 1. le mot s'efface, la caméra plonge sur l'étoile
      tl.to('[data-word]', { yPercent: -60, autoAlpha: 0, duration: 0.7 }, 0)
        .to('[data-foot]', { autoAlpha: 0, duration: 0.25 }, 0)
        .to('[data-bg]', { backgroundColor: '#f2c9d0', duration: 0.8 }, 0.1)
        .to(p, { x: 0.95, y: -0.12, ry: -0.12, rx: 0, scale: 1.25, camX: 0.25, camZ: 3.7, spin: 0.25, shadow: 0.2 }, 0)
        .fromTo('[data-a]', { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.4 }, 0.65)
        .to('[data-a]', { autoAlpha: 0, y: -60, duration: 0.3 }, 1.5)
        // 2. le sac pivote et passe à gauche
        .to(p, { x: -1.0, ry: 1.05, rx: 0.12, scale: 1.12, camX: -0.2, camZ: 4.3 }, 1.4)
        .fromTo('[data-b]', { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.4 }, 2.05)
        .to('[data-b]', { autoAlpha: 0, y: -60, duration: 0.3 }, 2.9)
        // 3. il revient entier, à l'achat
        .to(p, { x: 0.95, y: 0, ry: -0.45, rx: 0.06, scale: 1, camX: 0.1, camZ: 5.4, spin: 0.6 }, 2.8)
        .fromTo('[data-c]', { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.4 }, 3.5)
        .to({}, { duration: 0.5 })
    })
  }, { scope: root })

  const step = 'gutter motion-safe:absolute motion-safe:inset-x-0 motion-safe:bottom-[7svh] motion-safe:md:bottom-auto motion-safe:md:top-1/2 motion-safe:md:-translate-y-1/2 motion-reduce:py-16'
  return (
    <section ref={root} aria-label="Sac Étoile" className="relative bg-bissap motion-safe:h-[430svh] motion-reduce:bg-rose">
      <div className="top-0 motion-safe:sticky motion-safe:h-svh motion-safe:overflow-hidden">
        <div data-bg className="relative h-svh overflow-hidden bg-bissap motion-safe:absolute motion-safe:inset-0">
          <h1 data-word className="absolute inset-x-0 top-[27%] -translate-y-1/2 md:top-1/2 text-rose [padding-inline:2vw]"><ElasticWord text="DJASSA" play={ready} className="origin-center max-md:scale-y-[2.1]" /></h1>
          <div className="absolute inset-0" data-cursor={visible ? undefined : ''}>
            <Suspense fallback={null}><HeroScene pose={pose} color={bag.colors[color]!.hex} active={visible} still={reduced} onReady={onReady} /></Suspense>
          </div>
          <div data-foot className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-6 gutter pb-8 text-rose *:pointer-events-auto md:flex-row md:items-end md:justify-between md:pb-12">
            <p data-in className="max-w-[26rem] text-lg leading-snug md:text-xl">Sacs, son, montres et objets de maison. Dessinés à Abidjan, en partant du marché.</p>
            <div data-in><ButtonLink to="/boutique" tone="rose">Explorer la boutique</ButtonLink></div>
          </div>
        </div>

        <div className="pointer-events-none motion-reduce:pointer-events-auto motion-safe:absolute motion-safe:inset-0">
          <div data-a className={step}>
            <h2 className="text-large md:max-w-[8.5em]">L’étoile du logo est devenue un fermoir.</h2>
            <p className="mt-5 max-w-sm text-lg">Du laiton massif, poli, évidé au centre. On l’ouvre sans regarder.</p>
          </div>
          <div data-b className={`${step} md:flex md:justify-end`}>
            <div className="md:w-[42%]">
              <h2 className="text-large">Une couture rose fait tout le tour.</h2>
              <p className="mt-5 max-w-sm text-lg">Elle suit le rabat d’un bord à l’autre, point par point, sur un cuir grainé.</p>
            </div>
          </div>
          <div data-c className={step}>
            <div className="pointer-events-auto md:w-[44%]">
              <h2 className="text-large">{bag.name}</h2>
              <p className="tnum mt-4 text-xl font-medium">{fcfa(bag.price)}</p>
              <div className="my-6"><Swatches name="hero" colors={bag.colors} value={color} onChange={setColor} /></div>
              <ButtonLink to={`/produit/${bag.id}`}>Voir le {bag.name}</ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
