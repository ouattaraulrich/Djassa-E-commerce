import { useEffect } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { gsap, ScrollTrigger } from '../animations/gsap.ts'
import { useReducedMotion } from './useMedia.ts'

let lenis: Lenis | null = null
export const scrollToTop = () => { lenis?.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0) }
export const scrollToElement = (el: HTMLElement) => (lenis ? lenis.scrollTo(el) : el.scrollIntoView())
export const lockScroll = (locked: boolean) => {
  if (locked) lenis?.stop(); else lenis?.start()
  document.documentElement.style.overflow = locked ? 'hidden' : ''
}

export function useSmoothScroll() {
  const reduced = useReducedMotion()
  useEffect(() => {
    if (reduced) return
    const l = (lenis = new Lenis({ lerp: 0.11 }))
    const tick = (t: number) => l.raf(t * 1000)
    l.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0)
    return () => { gsap.ticker.remove(tick); l.destroy(); lenis = null }
  }, [reduced])
}
