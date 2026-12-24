const nf = new Intl.NumberFormat('fr-FR')
export const fcfa = (n: number) => `${nf.format(n)} FCFA`
