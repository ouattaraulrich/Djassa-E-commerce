import { useRef, type ReactNode } from 'react'
import { gsap, useGSAP } from '../animations/gsap.ts'
import { useFinePointer, useReducedMotion } from '../hooks/useMedia.ts'

export function Magnetic({ children, strength = 0.35 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const fine = useFinePointer(), reduced = useReducedMotion(), on = fine && !reduced
  useGSAP((_, safe) => {
    const el = ref.current
    if (!on || !el || !safe) return
    const move = safe((e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      gsap.to(el.firstElementChild, { x: (e.clientX - r.left - r.width / 2) * strength, y: (e.clientY - r.top - r.height / 2) * strength, duration: 0.5, ease: 'power3', overwrite: true })
    })
    const leave = safe(() => { gsap.to(el.firstElementChild, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.4)', overwrite: true }) })
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', leave)
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave) }
  }, { dependencies: [on] })
  return <span ref={ref} className="inline-block p-3 -m-3">{children}</span>
}
