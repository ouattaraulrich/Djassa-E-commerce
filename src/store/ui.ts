import { create } from 'zustand'

interface UiState {
  ready: boolean // l'introduction est terminée
  toast: { text: string; cart: boolean; key: number } | null
  setReady: () => void
  notify: (text: string, cart?: boolean) => void
  dismiss: () => void
}
export const useUi = create<UiState>()((set) => ({
  ready: false,
  toast: null,
  setReady: () => set({ ready: true }),
  notify: (text, cart = false) => set({ toast: { text, cart, key: Date.now() } }),
  dismiss: () => set({ toast: null }),
}))
