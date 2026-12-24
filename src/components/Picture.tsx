import { useRef, useState } from 'react'
import { gsap, MOTION, useGSAP } from '../animations/gsap.ts'

/** Image servie en deux tailles, avec un aplat de couleur pendant le chargement et un message si elle manque. */
export function Picture({ src, alt, sizes = '100vw', className = '', bg, eager = false }: { src: string; alt: string; sizes?: string; className?: string; bg?: string; eager?: boolean }) {
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading')
  const small = src.replace('.webp', '-s.webp')
  const wide = src.includes('scene-')
  if (state === 'error') return <div role="img" aria-label={alt} style={{ background: bg }} className={`grid place-items-center bg-rose p-4 text-center text-sm ${className}`}>Image indisponible</div>
  return (
    <img
      key={src} src={src} srcSet={`${small} ${wide ? 960 : 480}w, ${src} ${wide ? 1920 : 960}w`} sizes={sizes} alt={alt} decoding="async" draggable={false}
      width={wide ? 1920 : 960} height={1200} loading={eager ? 'eager' : 'lazy'} style={{ background: bg }}
      ref={(el) => { if (el?.complete && el.naturalWidth) setState('ok') }}
      onLoad={() => setState('ok')} onError={() => setState('error')} className={`object-cover ${className}`} data-state={state}
    />
  )
}

/** Image éditoriale : le cadre s'ouvre à l'arrivée, puis la photo glisse plus lentement que la page. */
export function RevealPicture({ className = '', ...img }: Parameters<typeof Picture>[0]) {
  const ref = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    gsap.matchMedia().add(MOTION, () => {
      const inner = ref.current!.firstElementChild!
      gsap.from(ref.current, { clipPath: 'inset(18% 14% 18% 14% round 2.5rem)', ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top 95%', end: 'top 35%', scrub: 0.5 } })
      gsap.fromTo(inner, { yPercent: -7, scale: 1.16 }, { yPercent: 7, scale: 1.16, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: true } })
    })
  }, { scope: ref })
  return <div ref={ref} style={{ clipPath: 'inset(0% 0% 0% 0% round 0rem)' }} className={`overflow-hidden ${className}`}><Picture {...img} className="size-full" /></div>
}
