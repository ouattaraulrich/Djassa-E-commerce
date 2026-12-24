export const STAR = 'M50 6l12.9 28.7 31.3 3.3-23.4 21 6.6 30.8L50 74.1 22.6 89.8l6.6-30.8-23.4-21 31.3-3.3z'
export const Star = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 100 100" aria-hidden className={className}><path d={STAR} fill="none" stroke="currentColor" strokeWidth="9" /></svg>
)
