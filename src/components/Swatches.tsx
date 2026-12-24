import type { Color } from '../types/index.ts'

export function Swatches({ colors, value, onChange, name }: { colors: Color[]; value: number; onChange: (i: number) => void; name: string }) {
  return (
    <fieldset className="flex flex-wrap items-center gap-3">
      <legend className="sr-only">Couleur</legend>
      {colors.map((c, i) => (
        <label key={c.name} title={c.name} className="relative grid size-11 place-items-center rounded-full has-focus-visible:outline-3 has-focus-visible:outline-offset-2">
          <input type="radio" name={name} className="absolute inset-0 opacity-0" checked={i === value} onChange={() => onChange(i)} />
          <span className="sr-only">{c.name}</span>
          <span aria-hidden className={`rounded-full border-2 border-white shadow-[0_0_0_2px_currentColor] transition-[width,height] duration-300 ${i === value ? 'size-10' : 'size-7'}`} style={{ background: c.hex }} />
        </label>
      ))}
    </fieldset>
  )
}
