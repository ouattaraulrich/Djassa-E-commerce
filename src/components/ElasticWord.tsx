import { useRef } from 'react'
import { gsap, useGSAP } from '../animations/gsap.ts'
import { useReducedMotion } from '../hooks/useMedia.ts'

const MIN = 50, MAX = 150, BASE = 100

/**
 * Mot-signature : les lettres proches du pointeur s'élargissent, les autres se resserrent, la largeur totale ne bouge pas.
 * Au toucher (sans survol), une onde parcourt le mot une fois à l'arrivée.
 */
export function ElasticWord({ text, className = '', play = true }: { text: string; className?: string; play?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  const reduced = useReducedMotion()

  useGSAP(() => {
    const root = ref.current
    if (!root) return
    const letters = [...root.querySelectorAll<HTMLElement>('[data-l]')]
    const w = letters.map(() => BASE)
    let focus = -1, force = 0, visible = true, dead = false // focus : position 0..1 dans le mot

    const paint = () => letters.forEach((l, i) => { l.style.fontVariationSettings = `"wdth" ${w[i]!.toFixed(1)}` })
    const fit = () => {
      letters.forEach((l) => { l.style.fontVariationSettings = `"wdth" ${BASE}` })
      root.style.fontSize = '100px'
      const natural = letters.reduce((s, l) => s + l.getBoundingClientRect().width, 0)
      root.style.fontSize = `${(100 * root.clientWidth * 0.995) / natural}px`
      paint()
    }
    const tick = () => {
      if (!visible) return
      const raw = letters.map((_, i) => 1 + force * 2.2 * Math.exp(-(((i + 0.5) / letters.length - focus) ** 2) / 0.022))
      const mean = raw.reduce((a, b) => a + b, 0) / raw.length
      let moved = false
      raw.forEach((r, i) => {
        const target = gsap.utils.clamp(MIN, MAX, (r / mean) * BASE), next = w[i]! + (target - w[i]!) * 0.12
        if (Math.abs(next - w[i]!) > 0.05) { w[i] = next; moved = true }
      })
      if (moved) paint()
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const r = root.getBoundingClientRect()
      focus = (e.clientX - r.left) / r.width
      const dy = Math.abs(e.clientY - (r.top + r.height / 2)) / (r.height * 1.4)
      force = Math.max(0, 1 - dy)
    }
    void document.fonts.ready.then(() => { if (!dead) fit() })
    const ro = new ResizeObserver(fit); ro.observe(root)
    if (reduced) return () => { dead = true; ro.disconnect() }

    const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting }); io.observe(root)
    const wave = { f: -0.3 }
    if (play) gsap.to(wave, { f: 1.4, duration: 2, delay: 0.5, ease: 'power1.inOut', onUpdate: () => { focus = wave.f; force = 1 }, onComplete: () => { force = 0 }, scrollTrigger: { trigger: root, start: 'top 95%' } })
    gsap.ticker.add(tick); addEventListener('pointermove', move)
    return () => { dead = true; ro.disconnect(); io.disconnect(); gsap.ticker.remove(tick); removeEventListener('pointermove', move) }
  }, { dependencies: [text, reduced, play] })

  return (
    <span ref={ref} className={`flex w-full justify-between font-display font-[900] leading-[0.76] ${className}`}>
      <span className="sr-only">{text}</span>
      {[...text].map((c, i) => <span key={i} data-l aria-hidden className="inline-block">{c}</span>)}
    </span>
  )
}
