import { useRef, type ReactNode } from 'react'
import { gsap, MOTION, SplitText, useGSAP } from '../animations/gsap.ts'

/** Titre dont les caractères montent un à un à l'entrée dans l'écran. */
export function RevealTitle({ as: Tag = 'h2', className = '', children, id }: { as?: 'h1' | 'h2'; className?: string; children: ReactNode; id?: string }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useGSAP(() => {
    gsap.matchMedia().add(MOTION, () => {
      SplitText.create(ref.current, {
        type: 'words,chars', mask: 'words', autoSplit: true,
        onSplit: (s) => gsap.from(s.chars, { yPercent: 115, rotate: 6, duration: 0.9, stagger: 0.018, ease: 'power4.out', scrollTrigger: { trigger: ref.current, start: 'top 88%', once: true } }),
      })
    })
  }, { scope: ref })
  return <Tag ref={ref} id={id} className={className}>{children}</Tag>
}

/** Paragraphe qui s'encre caractère par caractère avec le défilement. */
export function InkText({ className = '', children }: { className?: string; children: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  useGSAP(() => {
    gsap.matchMedia().add(MOTION, () => {
      SplitText.create(ref.current, {
        type: 'words,chars', autoSplit: true,
        onSplit: (s) => gsap.fromTo(s.chars, { opacity: 0.16 }, { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top 78%', end: 'bottom 48%', scrub: 0.4 } }),
      })
    })
  }, { scope: ref })
  return <p ref={ref} className={className}>{children}</p>
}
