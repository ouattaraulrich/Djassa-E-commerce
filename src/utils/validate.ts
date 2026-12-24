export const validEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim())
/** Numéro ivoirien à 10 chiffres, avec ou sans +225. */
export const validPhone = (s: string) => /^(?:(?:\+|00)225)?0[1-9]\d{8}$/.test(s.replace(/[\s.-]/g, ''))
