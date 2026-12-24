import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { EASE } from '../animations/transitions.ts'
import { lockScroll } from '../hooks/useSmoothScroll.ts'
import { useCartCount } from '../store/cart.ts'
import { Magnetic } from './Magnetic.tsx'
import { Star } from './Star.tsx'

const links = [{ to: '/boutique', label: 'Boutique' }, { to: '/collections', label: 'Collections' }]

export function Header() {
  const count = useCartCount()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const toggle = useRef<HTMLButtonElement>(null), menu = useRef<HTMLDivElement>(null)
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    lockScroll(true)
    menu.current?.querySelector('a')?.focus()
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); toggle.current?.focus() } }
    // En passant sur grand écran, le menu disparaît : il ne doit pas laisser la page bloquée.
    const wide = matchMedia('(min-width: 52rem)'), close = () => setOpen(false)
    addEventListener('keydown', key); wide.addEventListener('change', close)
    return () => { lockScroll(false); removeEventListener('keydown', key); wide.removeEventListener('change', close) }
  }, [open])

  return (
    <>
      <a href="#contenu" className="fixed left-4 top-2 z-90 -translate-y-24 rounded-full bg-nuit px-5 py-3 text-white focus:translate-y-0">Aller au contenu</a>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-60 flex items-center justify-between gutter pt-4 text-bissap *:pointer-events-auto md:pt-6">
        <Magnetic strength={0.2}>
          <Link to="/" aria-label="DJASSA, accueil" className="flex h-12 items-center gap-1.5 rounded-full bg-white px-3.5 font-display md:gap-2 md:pl-4 md:pr-5 md:text-lg font-black"><Star className="size-5" />DJASSA</Link>
        </Magnetic>
        <div className="flex h-12 items-center rounded-full bg-white p-1 font-semibold">
          <nav aria-label="Navigation principale" className="hidden md:flex">
            {links.map((l) => <NavLink key={l.to} to={l.to} className={({ isActive }) => `rounded-full px-5 py-2 transition-colors duration-300 hover:bg-rose ${isActive ? 'bg-rose' : ''}`}>{l.label}</NavLink>)}
          </nav>
          <Link to="/panier" className="flex h-10 items-center gap-2 rounded-full px-3 transition md:px-5-colors duration-300 hover:bg-rose" aria-label={`Panier, ${count} article${count > 1 ? 's' : ''}`}>
            Panier
            <motion.span key={count} initial={{ scale: 1.7 }} animate={{ scale: 1 }} className="tnum grid min-w-6 place-items-center rounded-full bg-bissap px-1.5 text-sm leading-6 text-white">{count}</motion.span>
          </Link>
          <button ref={toggle} type="button" className="h-10 rounded-full bg-bissap px-4 text-white md:hidden" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>{open ? 'Fermer' : 'Menu'}</button>
        </div>
      </header>
      <AnimatePresence>
        {open && (
          <motion.div id="menu" ref={menu} className="fixed inset-0 z-50 flex flex-col justify-end bg-bissap gutter pb-12 text-rose md:hidden"
            initial={{ clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: 'inset(0 0 0% 0)' }} exit={{ clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 0.7, ease: EASE }}>
            <nav aria-label="Menu" className="flex flex-col gap-3">
              {[{ to: '/', label: 'Accueil' }, ...links, { to: '/panier', label: 'Panier' }].map((l, i) => (
                <motion.div key={l.to} initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.25 + i * 0.06, duration: 0.6, ease: 'easeOut' }}>
                  <Link to={l.to} onClick={() => setOpen(false)} className="block font-display text-[13vw] font-extrabold leading-none">{l.label}</Link>
                </motion.div>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
