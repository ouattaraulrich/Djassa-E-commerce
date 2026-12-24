import { useEffect } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { useUi } from '../store/ui.ts'

export function Toast() {
  const { toast, dismiss } = useUi()
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(dismiss, 5000)
    return () => clearTimeout(t)
  }, [toast, dismiss])
  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-5 z-70 flex justify-center">
      <AnimatePresence mode="popLayout">
        {toast && (
          <motion.div key={toast.key} initial={{ y: 90, scale: 0.9 }} animate={{ y: 0, scale: 1 }} exit={{ y: 90, opacity: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            className="pointer-events-auto flex items-center gap-5 rounded-full bg-nuit py-2 pl-6 pr-2 text-white">
            <span>{toast.text}</span>
            {toast.cart ? <Link to="/panier" onClick={dismiss} className="shrink-0 rounded-full bg-rose px-5 py-2.5 font-semibold text-nuit">Voir le panier</Link>
              : <button type="button" onClick={dismiss} className="rounded-full bg-rose px-5 py-2.5 font-semibold text-nuit">Fermer</button>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
