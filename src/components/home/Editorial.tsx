import { ButtonLink } from '../Button.tsx'
import { RevealPicture } from '../Picture.tsx'
import { InkText } from '../Text.tsx'

export function Editorial() {
  return (
    <section aria-label="La maison" className="bg-coton py-28 md:py-48">
      <InkText className="gutter font-display text-[clamp(2rem,5.2vw,5.6rem)] font-bold leading-[1.04] tracking-tight text-bissap [font-stretch:84%] md:mr-[8vw]">
        En nouchi, le djassa c’est le marché. On y va pour une chose, on en trouve dix. On discute, on touche, on revient. Nous avons gardé tout ça, et redessiné les objets.
      </InkText>
      <div className="mt-24 grid items-end gap-10 md:mt-40 md:grid-cols-12">
        <RevealPicture src="/images/scene-atelier.webp" alt="Gros plan sur le fermoir étoile et la couture rose du Sac Étoile" sizes="(min-width: 52rem) 66vw, 100vw" className="aspect-4/3 md:col-span-8" />
        <div className="gutter md:col-span-4 md:pl-4">
          <h3 className="text-3xl">Le grain se voit de près</h3>
          <p className="mb-8 mt-4 max-w-sm text-lg">Chaque objet du site existe en volume. Ouvrez une fiche, tournez-le, zoomez jusqu’à la couture.</p>
          <ButtonLink to="/produit/sac-etoile">Regarder de près</ButtonLink>
        </div>
      </div>
    </section>
  )
}
