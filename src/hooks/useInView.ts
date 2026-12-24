import { useEffect, useState, type RefObject } from 'react'

/** `seen` reste vrai après la première approche (montage différé), `visible` suit l'écran (pause du rendu). */
export function useInView(ref: RefObject<Element | null>, margin = '0px') {
  const [visible, setVisible] = useState(false), [seen, setSeen] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { setVisible(!!e?.isIntersecting); if (e?.isIntersecting) setSeen(true) }, { rootMargin: margin })
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [ref, margin])
  return { visible, seen }
}
