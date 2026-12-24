import { useEffect, useRef, useState } from 'react'
import { gsap } from '../animations/gsap.ts'
import { useFinePointer, useReducedMotion } from '../hooks/useMedia.ts'

/** Point qui s'ouvre en étiquette au-dessus d'un élément portant data-cursor="Voir". */
export function Cursor() {
  const enabled = useFinePointer(), reduced = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const [label, setLabel] = useState(''), [mode, setMode] = useState<'hidden' | 'dot' | 'link' | 'label'>('hidden')

  useEffect(() => {
    const el = ref.current
    if (!enabled || reduced || !el) return
    document.documentElement.classList.add('has-cursor')
    const x = gsap.quickTo(el, 'x', { duration: 0.22, ease: 'power3' }), y = gsap.quickTo(el, 'y', { duration: 0.22, ease: 'power3' })
    const move = (e: PointerEvent) => {
      x(e.clientX); y(e.clientY)
      const t = e.target as Element
      const text = t.closest?.<HTMLElement>('[data-cursor]')?.dataset.cursor
      if (t.closest?.('input, textarea, select')) setMode('hidden')
      else if (text && !t.closest('button')) { setLabel(text); setMode('label') }
      else setMode(t.closest?.('a, button, label') ? 'link' : 'dot')
    }
    const leave = () => setMode('hidden')
    addEventListener('pointermove', move); document.documentElement.addEventListener('pointerleave', leave)
    return () => { document.documentElement.classList.remove('has-cursor'); removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', leave) }
  }, [enabled, reduced])

  if (!enabled || reduced) return null
  const size = { hidden: 'size-0', dot: 'size-3.5', link: 'size-9 opacity-80', label: 'size-22' }[mode]
  return (
    <div ref={ref} aria-hidden className="pointer-events-none fixed left-0 top-0 z-100">
      <div className={`grid -translate-1/2 place-items-center overflow-hidden rounded-full bg-white text-sm font-semibold text-bissap shadow-[0_0_0_1.5px_var(--color-bissap)] transition-[width,height,opacity] duration-300 ease-out ${size}`}>
        <span className={mode === 'label' ? '' : 'opacity-0'}>{label}</span>
      </div>
    </div>
  )
}
