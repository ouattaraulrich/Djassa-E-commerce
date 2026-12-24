import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router'
import { Magnetic } from './Magnetic.tsx'

const tones = {
  bissap: ['bg-bissap text-white', 'bg-nuit'],
  rose: ['bg-rose text-nuit', 'bg-white'],
  nuit: ['bg-nuit text-white', 'bg-bissap'],
} as const
type Tone = keyof typeof tones

const shell = (tone: Tone, wide: boolean) =>
  `group relative isolate overflow-hidden rounded-full px-8 py-4 text-center font-semibold leading-tight ${wide ? 'block w-full' : 'inline-block'} ${tones[tone][0]} disabled:opacity-50`
/** Au survol, une seconde couleur monte comme un liquide qu'on verse. */
const Inside = ({ tone, children }: { tone: Tone; children: ReactNode }) => (
  <>
    <span aria-hidden className={`absolute -inset-x-4 top-full -z-10 h-[220%] rounded-[50%] transition-transform duration-700 ease-out group-enabled:group-hover:-translate-y-[78%] group-[a]:group-hover:-translate-y-[78%] ${tones[tone][1]}`} />
    {children}
  </>
)

export function ButtonLink({ to, tone = 'bissap', wide = false, children }: { to: string; tone?: Tone; wide?: boolean; children: ReactNode }) {
  const a = <Link to={to} className={shell(tone, wide)}><Inside tone={tone}>{children}</Inside></Link>
  return wide ? a : <Magnetic>{a}</Magnetic>
}
export function Button({ tone = 'bissap', wide = false, children, ...rest }: { tone?: Tone; wide?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  const b = <button type="button" {...rest} className={shell(tone, wide)}><Inside tone={tone}>{children}</Inside></button>
  return wide ? b : <Magnetic>{b}</Magnetic>
}
