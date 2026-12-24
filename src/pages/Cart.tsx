import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { ButtonLink } from '../components/Button.tsx'
import { Picture } from '../components/Picture.tsx'
import { QuantityStepper } from '../components/QuantityStepper.tsx'
import { RevealTitle } from '../components/Text.tsx'
import { TotalsList, useTotals } from '../components/TotalsList.tsx'
import { useTitle } from '../hooks/usePage.ts'
import { getProduct, image } from '../services/catalog.ts'
import { FREE_SHIPPING_FROM } from '../services/pricing.ts'
import { useCart } from '../store/cart.ts'
import { fcfa } from '../utils/format.ts'

export default function Cart() {
  useTitle('Panier')
  const { lines, promo, setQuantity, applyPromo, clearPromo } = useCart(), totals = useTotals()
  const [code, setCode] = useState(''), [bad, setBad] = useState(false)
  const missing = FREE_SHIPPING_FROM - (totals.subtotal - totals.discount)

  if (!lines.length) return (
    <div className="grid min-h-svh items-end gap-8 bg-rose gutter pb-16 pt-32 md:grid-cols-2 md:items-center">
      <div>
        <RevealTitle as="h1" className="text-giant">Le panier est vide</RevealTitle>
        <p className="mb-9 mt-6 max-w-sm text-lg">Un cabas pour commencer ? Il porte jusqu’à 12 kg.</p>
        <div className="flex flex-wrap gap-4"><ButtonLink to="/boutique">Explorer la boutique</ButtonLink><ButtonLink to="/produit/cabas-adjame" tone="nuit">Voir le Cabas Adjamé</ButtonLink></div>
      </div>
      <Picture src={image('cabas-adjame', 1)} alt="" bg="#8e1238" sizes="(min-width: 52rem) 45vw, 100vw" className="order-first h-[36svh] w-full rounded-[2rem] md:order-none md:h-[72svh]" />
    </div>
  )

  const redeem = (e: FormEvent) => { e.preventDefault(); const ok = applyPromo(code); setBad(!ok); if (ok) setCode('') }
  return (
    <div className="gutter pb-32 pt-32 md:pt-44">
      <RevealTitle as="h1" className="text-giant">Panier</RevealTitle>
      <div className="mt-12 grid items-start gap-12 lg:grid-cols-[1.6fr_1fr] lg:gap-20">
        <ul className="space-y-6">
          <AnimatePresence initial={false}>
            {lines.map((l) => {
              const p = getProduct(l.productId)!, i = Math.max(0, p.colors.findIndex((c) => c.name === l.color))
              const others = lines.filter((o) => o !== l && o.productId === l.productId).reduce((s, o) => s + o.quantity, 0)
              return (
                <motion.li key={`${l.productId}-${l.color}-${l.size}`} layout exit={{ opacity: 0, x: -80 }} transition={{ duration: 0.4 }} className="flex gap-5 md:gap-8">
                  <Link to={`/produit/${p.id}`} className="shrink-0"><Picture src={image(p.id, i + 1)} alt={`${p.name}, ${l.color}`} bg={p.backdrop} sizes="180px" className="h-36 w-28 rounded-2xl md:h-52 md:w-42" /></Link>
                  <div className="flex min-w-0 grow flex-col justify-between py-1">
                    <div className="flex flex-wrap justify-between gap-x-6">
                      <div><h2 className="text-2xl md:text-3xl">{p.name}</h2><p className="mt-1">{[l.color, l.size].filter(Boolean).join(', ')}</p></div>
                      <p className="tnum text-lg font-medium">{fcfa(p.price * l.quantity)}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                      <QuantityStepper name={p.name} value={l.quantity} max={p.stock - others} onChange={(n) => setQuantity(l, n)} />
                      <button type="button" className="link" aria-label={`Supprimer ${p.name}, ${l.color}`} onClick={() => setQuantity(l, 0)}>Supprimer</button>
                    </div>
                  </div>
                </motion.li>
              )
            })}
          </AnimatePresence>
        </ul>
        <aside aria-label="Total de la commande" className="rounded-[2rem] bg-rose p-7 md:p-9 lg:sticky lg:top-28">
          {promo ? <p className="mb-6 flex justify-between gap-4"><span>Code <strong>{promo}</strong> activé</span><button type="button" className="link" onClick={clearPromo}>Retirer</button></p> : (
            <form onSubmit={redeem} className="mb-5">
              <label htmlFor="code" className="mb-2 block font-semibold">Code promo</label>
              <div className="flex gap-2">
                <input id="code" className="field min-w-0" value={code} aria-invalid={bad} aria-describedby="code-e" onChange={(e) => { setCode(e.target.value); setBad(false) }} />
                <button className="rounded-full bg-nuit px-6 font-semibold text-white transition-colors hover:bg-bissap">Activer</button>
              </div>
              <p id="code-e" role="alert" className="mt-1 min-h-6">{bad ? 'Ce code n’est pas valable. Vérifiez son orthographe.' : ''}</p>
            </form>
          )}
          <TotalsList totals={totals} />
          <p className="my-6">{missing > 0 ? `Encore ${fcfa(missing)} pour la livraison offerte.` : 'La livraison est offerte.'}</p>
          <ButtonLink wide to="/commander">Passer la commande</ButtonLink>
        </aside>
      </div>
    </div>
  )
}
