import { useSyncExternalStore } from 'react'

export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (cb) => { const m = matchMedia(query); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb) },
    () => matchMedia(query).matches,
  )
}
export const useReducedMotion = () => useMedia('(prefers-reduced-motion: reduce)')
export const useFinePointer = () => useMedia('(hover: hover) and (pointer: fine)')

const nav = navigator as Navigator & { deviceMemory?: number }
/** Téléphones et machines modestes : pas d'ombres portées, définition réduite. */
export const lowPower = matchMedia('(pointer: coarse)').matches || navigator.hardwareConcurrency <= 4 || (nav.deviceMemory ?? 8) <= 4
