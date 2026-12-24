import { ButtonLink } from '../components/Button.tsx'
import { useTitle } from '../hooks/usePage.ts'

export default function NotFound({ what = 'Cette page' }: { what?: string }) {
  useTitle('Introuvable')
  return (
    <div className="grid min-h-svh place-content-center justify-items-start gap-8 bg-rose gutter pt-24">
      <h1 className="text-giant">{what} n’existe pas</h1>
      <p className="max-w-md text-lg">Le lien est peut-être ancien. Tout ce qui est en vente se trouve dans la boutique.</p>
      <ButtonLink to="/boutique">Aller à la boutique</ButtonLink>
    </div>
  )
}
