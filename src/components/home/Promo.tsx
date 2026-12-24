import { useCart } from '../../store/cart.ts'
import { useUi } from '../../store/ui.ts'
import { PROMO } from '../../services/pricing.ts'
import { Button, ButtonLink } from '../Button.tsx'
import { ElasticWord } from '../ElasticWord.tsx'

export function Promo() {
  const { promo, applyPromo } = useCart(), notify = useUi((s) => s.notify)
  return (
    <section aria-labelledby="promo" className="overflow-hidden bg-safran py-20 text-nuit md:py-32">
      <h2 id="promo" className="gutter text-large">Dix pour cent pour dire bienvenue</h2>
      <div className="px-[2vw] py-12 md:py-16"><ElasticWord text={PROMO.code} className="max-md:scale-y-150" /></div>
      <div className="flex flex-col gap-6 gutter md:flex-row md:items-center md:justify-between">
        <p className="max-w-md text-lg">Le code {PROMO.code} retire 10 % sur tout le panier. Un geste suffit pour l’activer.</p>
        {promo ? <ButtonLink to="/boutique" tone="nuit">Code activé, choisir un objet</ButtonLink>
          : <Button tone="nuit" onClick={() => { applyPromo(PROMO.code); notify(`Code ${PROMO.code} activé : 10 % retirés du panier`) }}>Activer le code</Button>}
      </div>
    </section>
  )
}
