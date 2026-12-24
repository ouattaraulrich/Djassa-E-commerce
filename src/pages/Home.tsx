import { Hero } from '../components/home/Hero.tsx'
import { CollectionsRail } from '../components/home/CollectionsRail.tsx'
import { Popular } from '../components/home/Popular.tsx'
import { NewArrivals } from '../components/home/NewArrivals.tsx'
import { Editorial } from '../components/home/Editorial.tsx'
import { Promo } from '../components/home/Promo.tsx'
import { useTitle } from '../hooks/usePage.ts'

export default function Home({ onHeroReady }: { onHeroReady: () => void }) {
  useTitle('DJASSA')
  return (
    <>
      <Hero onReady={onHeroReady} />
      <CollectionsRail />
      <Popular />
      <NewArrivals />
      <Editorial />
      <Promo />
    </>
  )
}
