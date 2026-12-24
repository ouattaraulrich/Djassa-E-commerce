import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Route, Routes, useLocation } from 'react-router'
import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
import { ScrollTrigger } from './animations/gsap.ts'
import { EASE } from './animations/transitions.ts'
import { Cursor } from './components/Cursor.tsx'
import { Footer } from './components/Footer.tsx'
import { Header } from './components/Header.tsx'
import { Intro } from './components/Intro.tsx'
import { Toast } from './components/Toast.tsx'
import { scrollToTop, useSmoothScroll } from './hooks/useSmoothScroll.ts'

const Home = lazy(() => import('./pages/Home.tsx'))
const Shop = lazy(() => import('./pages/Shop.tsx'))
const ProductPage = lazy(() => import('./pages/ProductPage.tsx'))
const Collections = lazy(() => import('./pages/Collections.tsx'))
const Cart = lazy(() => import('./pages/Cart.tsx'))
const Checkout = lazy(() => import('./pages/Checkout.tsx'))
const OrderPage = lazy(() => import('./pages/OrderPage.tsx'))
const NotFound = lazy(() => import('./pages/NotFound.tsx'))

/** Une page qui ne se charge pas (réseau, nouvelle version en ligne) propose de recharger au lieu d'un écran blanc. */
class PageBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    return this.state.failed ? (
      <div role="alert" className="grid min-h-svh place-content-center gap-6 p-6 text-center">
        <h1 className="text-large">La page n’a pas pu s’afficher</h1>
        <p>Vérifiez votre connexion, puis rechargez. Votre panier est conservé.</p>
        <button type="button" className="mx-auto rounded-full bg-bissap px-8 py-4 font-semibold text-white" onClick={() => location.reload()}>Recharger la page</button>
      </div>
    ) : this.props.children
  }
}

/** Rideau : la page sortante est recouverte, la suivante est découverte. */
function Curtain() {
  return (
    <motion.div aria-hidden className="pointer-events-none fixed inset-0 z-65 bg-bissap"
      variants={{
        initial: { clipPath: 'inset(0% 0% 0% 0%)' },
        enter: { clipPath: 'inset(0% 0% 100% 0%)', transition: { duration: 0.75, ease: EASE, delay: 0.1 } },
        exit: { clipPath: ['inset(100% 0% 0% 0%)', 'inset(0% 0% 0% 0%)'], transition: { duration: 0.55, ease: EASE } },
      }} />
  )
}

export function App() {
  useSmoothScroll()
  const location = useLocation()
  const main = useRef<HTMLElement>(null), first = useRef(true)
  const onHome = location.pathname === '/'
  const [startedHome] = useState(onHome), [heroReady, setHeroReady] = useState(false)
  const heroLoaded = useCallback(() => setHeroReady(true), [])

  // Les images et polices changent les hauteurs : les repères de défilement sont recalculés après coup.
  useEffect(() => { void document.fonts.ready.then(() => ScrollTrigger.refresh()) }, [])

  return (
    <MotionConfig reducedMotion="user">
      <Intro loaded={!startedHome || !onHome || heroReady} />
      <Cursor />
      <Header />
      <PageBoundary>
        <main id="contenu" ref={main} tabIndex={-1}>
          <AnimatePresence mode="wait" initial={false} onExitComplete={() => { scrollToTop(); main.current?.focus({ preventScroll: true }) }}>
            <motion.div key={location.pathname} initial="initial" animate="enter" exit="exit" onAnimationComplete={() => { if (!first.current) ScrollTrigger.refresh(); first.current = false }}>
              <Curtain />
              <Suspense fallback={<div role="status" className="grid min-h-svh place-items-center">Chargement…</div>}>
                <Routes location={location}>
                  <Route index element={<Home onHeroReady={heroLoaded} />} />
                  <Route path="boutique" element={<Shop />} />
                  <Route path="produit/:id" element={<ProductPage />} />
                  <Route path="collections" element={<Collections />} />
                  <Route path="panier" element={<Cart />} />
                  <Route path="commander" element={<Checkout />} />
                  <Route path="commande/:id" element={<OrderPage />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
                <Footer />
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </main>
      </PageBoundary>
      <Toast />
    </MotionConfig>
  )
}
