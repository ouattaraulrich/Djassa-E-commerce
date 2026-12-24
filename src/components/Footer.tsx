import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { categories } from '../services/catalog.ts'
import { subscribe } from '../services/newsletter.ts'
import { validEmail } from '../utils/validate.ts'
import { ElasticWord } from './ElasticWord.tsx'
import { RevealTitle } from './Text.tsx'
import { Button } from './Button.tsx'

export function Footer() {
  const [email, setEmail] = useState(''), [status, setStatus] = useState<'idle' | 'invalid' | 'done' | 'failed'>('idle')
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!validEmail(email)) return setStatus('invalid')
    try { await subscribe(email); setStatus('done') } catch { setStatus('failed') }
  }
  return (
    <footer className="overflow-hidden bg-bissap text-rose">
      <div className="grid gap-x-16 gap-y-14 gutter pb-20 pt-24 md:grid-cols-[1.5fr_1fr] md:pt-36">
        <div>
          <RevealTitle className="text-large">Le marché ouvre, vous êtes prévenu.</RevealTitle>
          {status === 'done' ? (
            <p role="status" className="mt-10 max-w-md text-lg">Adresse enregistrée sur cet appareil. Les envois commenceront à l’ouverture du service.</p>
          ) : (
            <form onSubmit={submit} noValidate className="mt-10 max-w-xl">
              <label htmlFor="news" className="mb-2 block">Votre e-mail</label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input id="news" type="email" autoComplete="email" className="field" placeholder="awa@exemple.ci" value={email} aria-invalid={status === 'invalid'} aria-describedby="news-e" onChange={(e) => { setEmail(e.target.value); setStatus('idle') }} />
                <Button type="submit" tone="rose">S’inscrire</Button>
              </div>
              <p id="news-e" role="alert" className="mt-2 min-h-6 text-white">{status === 'invalid' ? 'Entrez une adresse complète, par exemple awa@exemple.ci.' : status === 'failed' ? 'Ce navigateur bloque l’enregistrement. Autorisez le stockage local puis réessayez.' : ''}</p>
            </form>
          )}
        </div>
        <nav aria-label="Pied de page" className="grid grid-cols-2 content-end gap-8 text-lg">
          <ul className="space-y-2">{categories.map((c) => <li key={c.id}><Link className="link" to={`/boutique?categorie=${c.id}`}>{c.name}</Link></li>)}</ul>
          <ul className="space-y-2">
            <li><Link className="link" to="/boutique">Toute la boutique</Link></li>
            <li><Link className="link" to="/collections">Collections</Link></li>
            <li><Link className="link" to="/panier">Panier</Link></li>
          </ul>
        </nav>
      </div>
      <div className="gutter"><ElasticWord text="DJASSA" /></div>
      <p className="gutter pb-6 pt-6 text-sm">© {new Date().getFullYear()} DJASSA, Abidjan. Site de démonstration, produits et prix fictifs.</p>
    </footer>
  )
}
