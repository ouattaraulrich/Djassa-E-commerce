/** Prototype : garde l'adresse dans ce navigateur. À remplacer par POST /newsletter. */
export async function subscribe(email: string): Promise<void> {
  localStorage.setItem('djassa-newsletter', email.trim())
}
