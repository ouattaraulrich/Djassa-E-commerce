export function QuantityStepper({ value, max, onChange, name }: { value: number; max: number; onChange: (n: number) => void; name: string }) {
  const b = 'grid size-11 place-items-center rounded-full text-xl transition-colors hover:bg-rose disabled:opacity-35 disabled:hover:bg-transparent'
  return (
    <div role="group" aria-label={`Quantité, ${name}`} className="inline-flex items-center rounded-full bg-white">
      <button type="button" className={b} disabled={value <= 1} aria-label="Retirer un" onClick={() => onChange(value - 1)}>−</button>
      <span className="tnum min-w-7 text-center font-semibold" aria-live="polite">{value}</span>
      <button type="button" className={b} disabled={value >= max} aria-label="Ajouter un" onClick={() => onChange(value + 1)}>+</button>
    </div>
  )
}
