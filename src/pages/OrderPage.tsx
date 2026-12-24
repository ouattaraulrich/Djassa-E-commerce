import { useParams } from 'react-router'
import { ButtonLink } from '../components/Button.tsx'
import { RevealTitle } from '../components/Text.tsx'
import { TotalsList } from '../components/TotalsList.tsx'
import { useTitle } from '../hooks/usePage.ts'
import { getProduct } from '../services/catalog.ts'
import { getOrder } from '../services/orders.ts'
import { paymentMethods } from '../services/payment.ts'
import NotFound from './NotFound.tsx'

export default function OrderPage() {
  const order = getOrder(useParams().id ?? '')
  useTitle('Commande enregistrée')
  if (!order) return <NotFound what="Cette commande" />
  return (
    <div className="grid min-h-svh gap-14 bg-lagune gutter pb-24 pt-36 text-white md:grid-cols-[1.3fr_1fr] md:items-end md:pt-44">
      <div>
        <RevealTitle as="h1" className="text-giant">Commande enregistrée</RevealTitle>
        <p className="mt-8 max-w-lg text-xl">Numéro {order.id}. Rien n’a été payé : le paiement ({paymentMethods.find((m) => m.id === order.paymentMethod)?.name}) n’est pas encore connecté sur ce prototype.</p>
        <p className="mb-10 mt-4 max-w-lg text-lg">La commande est conservée dans ce navigateur uniquement. Elle n’a pas été transmise à une boutique.</p>
        <ButtonLink to="/boutique" tone="rose">Retourner à la boutique</ButtonLink>
      </div>
      <div className="rounded-[2rem] bg-white p-7 text-nuit md:p-9">
        <ul className="mb-6 space-y-2">{order.lines.map((l) => <li key={`${l.productId}-${l.color}-${l.size}`}>{l.quantity} × {getProduct(l.productId)?.name ?? l.productId} ({[l.color, l.size].filter(Boolean).join(', ')})</li>)}</ul>
        <TotalsList totals={order.totals} />
        <p className="mt-6">Livraison : {order.customer.name}, {order.customer.address}, {order.customer.commune}</p>
      </div>
    </div>
  )
}
