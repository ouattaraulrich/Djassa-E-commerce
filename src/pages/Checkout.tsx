import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { Button, ButtonLink } from '../components/Button.tsx'
import { Picture } from '../components/Picture.tsx'
import { RevealTitle } from '../components/Text.tsx'
import { TotalsList, useTotals } from '../components/TotalsList.tsx'
import { useTitle } from '../hooks/usePage.ts'
import { getProduct, image } from '../services/catalog.ts'
import { createOrder } from '../services/orders.ts'
import { paymentMethods, startPayment } from '../services/payment.ts'
import { useCart } from '../store/cart.ts'
import type { Customer, PaymentMethod } from '../types/index.ts'
import { fcfa } from '../utils/format.ts'
import { validEmail, validPhone } from '../utils/validate.ts'

const communes = ['Abobo', 'Adjamé', 'Anyama', 'Attécoubé', 'Bingerville', 'Cocody', 'Koumassi', 'Marcory', 'Plateau', 'Port-Bouët', 'Songon', 'Treichville', 'Yopougon', 'Hors d’Abidjan']
const empty: Customer = { name: '', email: '', phone: '', commune: '', address: '', note: '' }
type Errors = Partial<Record<keyof Customer, string>>

function check(c: Customer): Errors {
  const e: Errors = {}
  if (c.name.trim().length < 2) e.name = 'Indiquez votre nom complet.'
  if (!validEmail(c.email)) e.email = 'Entrez une adresse complète, par exemple awa@exemple.ci.'
  if (!validPhone(c.phone)) e.phone = 'Entrez un numéro ivoirien à 10 chiffres, par exemple 07 00 00 00 00.'
  if (!c.commune) e.commune = 'Choisissez une commune.'
  if (c.address.trim().length < 5) e.address = 'Décrivez l’adresse : quartier, rue ou repère.'
  return e
}

export default function Checkout() {
  useTitle('Commander')
  const { lines, clear } = useCart(), totals = useTotals(), navigate = useNavigate()
  const [c, setC] = useState(empty), [errors, setErrors] = useState<Errors>({}), [method, setMethod] = useState<PaymentMethod>('mobile-money')
  const [busy, setBusy] = useState(false), [failed, setFailed] = useState(false), form = useRef<HTMLFormElement>(null)

  if (!lines.length && !busy) return (
    <div className="grid min-h-svh place-content-center justify-items-start gap-8 bg-rose gutter">
      <h1 className="text-giant">Rien à commander</h1>
      <p className="text-lg">Ajoutez d’abord un objet au panier.</p>
      <ButtonLink to="/boutique">Explorer la boutique</ButtonLink>
    </div>
  )

  const submit = async (ev: FormEvent) => {
    ev.preventDefault()
    const e = check(c); setErrors(e); setFailed(false)
    const first = (Object.keys(empty) as (keyof Customer)[]).find((k) => e[k])
    if (first) { form.current?.querySelector<HTMLElement>(`#${first}`)?.focus(); return }
    setBusy(true)
    try {
      const order = await createOrder({ customer: c, paymentMethod: method, lines, totals })
      const session = await startPayment(order)
      if (session.kind === 'redirect') { location.assign(session.url); return }
      await navigate(`/commande/${order.id}`); clear()
    } catch { setFailed(true); setBusy(false) }
  }
  const bind = (k: keyof Customer) => ({
    id: k, name: k, className: 'field', value: c[k], 'aria-invalid': !!errors[k], 'aria-describedby': `${k}-e`,
    onChange: (e: { target: { value: string } }) => { setC({ ...c, [k]: e.target.value }); if (errors[k]) setErrors({ ...errors, [k]: undefined }) },
  })
  const row = (k: keyof Customer, label: string, input: ReactNode) => (
    <div><label htmlFor={k} className="mb-1.5 block font-semibold">{label}</label>{input}<p id={`${k}-e`} role="alert" className="mt-1 min-h-6 text-[#b0121a]">{errors[k]}</p></div>
  )

  return (
    <div className="gutter pb-32 pt-32 md:pt-44">
      <RevealTitle as="h1" className="text-giant">Commander</RevealTitle>
      <form ref={form} noValidate onSubmit={submit} className="mt-12 grid items-start gap-14 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
        <div className="space-y-12">
          <fieldset>
            <legend className="mb-5 font-display text-3xl font-extrabold">Vous</legend>
            <div className="grid gap-x-4 gap-y-1 sm:grid-cols-2">
              <div className="sm:col-span-2">{row('name', 'Nom complet', <input {...bind('name')} autoComplete="name" />)}</div>
              {row('email', 'E-mail', <input {...bind('email')} type="email" autoComplete="email" />)}
              {row('phone', 'Téléphone', <input {...bind('phone')} type="tel" autoComplete="tel" placeholder="07 00 00 00 00" />)}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-5 font-display text-3xl font-extrabold">Livraison</legend>
            {row('commune', 'Commune', <select {...bind('commune')} autoComplete="address-level2"><option value="">Choisir</option>{communes.map((x) => <option key={x}>{x}</option>)}</select>)}
            {row('address', 'Adresse ou repère', <input {...bind('address')} autoComplete="street-address" placeholder="Angré 8e tranche, derrière la pharmacie" />)}
            {row('note', 'Consigne pour le livreur (facultatif)', <textarea {...bind('note')} rows={3} />)}
          </fieldset>
          <fieldset>
            <legend className="mb-5 font-display text-3xl font-extrabold">Paiement</legend>
            <div className="grid gap-3 sm:grid-cols-3">
              {paymentMethods.map((m) => (
                <label key={m.id} className={`relative rounded-3xl p-5 transition-colors duration-300 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 ${method === m.id ? 'bg-bissap text-white' : 'bg-white hover:bg-rose'}`}>
                  <input type="radio" name="paiement" className="absolute inset-0 opacity-0" checked={method === m.id} onChange={() => setMethod(m.id)} />
                  <span className="block font-semibold">{m.name}</span><span className="mt-1 block text-sm">{m.hint}</span>
                </label>
              ))}
            </div>
            <p className="mt-4 max-w-xl">Le paiement en ligne n’est pas encore ouvert. Votre commande sera enregistrée sans aucun débit.</p>
          </fieldset>
        </div>
        <aside aria-label="Récapitulatif" className="rounded-[2rem] bg-rose p-7 md:p-9 lg:sticky lg:top-28">
          <h2 className="mb-6 text-3xl">Récapitulatif</h2>
          <ul className="mb-8 space-y-4">
            {lines.map((l) => { const p = getProduct(l.productId)!; return (
              <li key={`${l.productId}-${l.color}-${l.size}`} className="flex items-center gap-4">
                <Picture src={image(p.id, Math.max(0, p.colors.findIndex((x) => x.name === l.color)) + 1)} alt="" bg={p.backdrop} sizes="64px" className="h-20 w-16 rounded-xl" />
                <span className="grow"><strong className="block">{p.name}</strong>{[l.color, l.size, `× ${l.quantity}`].filter(Boolean).join(', ')}</span>
                <span className="tnum shrink-0">{fcfa(p.price * l.quantity)}</span>
              </li>) })}
          </ul>
          <TotalsList totals={totals} />
          <div className="mt-8"><Button type="submit" wide disabled={busy}>{busy ? 'Enregistrement…' : 'Enregistrer la commande'}</Button></div>
          <p role="alert" className="mt-3">{failed ? 'La commande n’a pas pu être enregistrée. Autorisez le stockage local de ce navigateur, puis réessayez. Votre panier est intact.' : ''}</p>
        </aside>
      </form>
    </div>
  )
}
