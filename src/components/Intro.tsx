import { useEffect, useRef, useState } from 'react'
import { gsap, useGSAP } from '../animations/gsap.ts'
import { useReducedMotion } from '../hooks/useMedia.ts'
import { lockScroll } from '../hooks/useSmoothScroll.ts'
import { useUi } from '../store/ui.ts'
import { STAR } from './Star.tsx'

/** L'étoile se trace pendant le vrai chargement de la scène, puis grandit et ouvre la page. `loaded` est vrai quand la 3D est prête. */
export function Intro({ loaded }: { loaded: boolean }) {
  const ref = useRef<HTMLDivElement>(null), [gone, setGone] = useState(false), [late, setLate] = useState(false)
  const setReady = useUi((s) => s.setReady), reduced = useReducedMotion()
  const go = loaded || late
  useEffect(() => { const t = setTimeout(() => setLate(true), 9000); return () => clearTimeout(t) }, []) // réseau lent : on ouvre quand même
  useEffect(() => { if (gone) return; lockScroll(true); return () => lockScroll(false) }, [gone])

  useGSAP(() => { if (!reduced) gsap.fromTo('path', { strokeDashoffset: 1 }, { strokeDashoffset: 0.25, duration: 1.6, ease: 'power2.out' }) }, { scope: ref })
  useGSAP(() => {
    if (!go) return
    if (reduced) { setReady(); setGone(true); return }
    gsap.timeline({ onComplete: () => setGone(true) })
      .to('path', { strokeDashoffset: 0, duration: 0.7, ease: 'power2.inOut', overwrite: true })
      .to('svg', { scale: 0.8, duration: 0.35, ease: 'power2.in' })
      .to('svg', { scale: 34, rotate: 72, duration: 1.1, ease: 'power3.in' })
      .to(ref.current, { autoAlpha: 0, duration: 0.45 }, '-=0.3')
      .call(setReady, [], '-=0.45')
  }, { dependencies: [go], scope: ref })

  if (gone) return null
  return (
    <div ref={ref} role="status" className="fixed inset-0 z-80 grid place-items-center overflow-hidden bg-rose text-bissap">
      <span className="sr-only">Chargement de la boutique</span>
      <svg viewBox="0 0 100 100" aria-hidden className="w-28"><path d={STAR} pathLength={1} strokeDasharray="1" fill="none" stroke="currentColor" strokeWidth="9" /></svg>
    </div>
  )
}
