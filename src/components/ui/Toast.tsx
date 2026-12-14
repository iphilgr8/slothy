import { useEffect } from 'react'
import { motion } from 'motion/react'
import { spring } from '../../lib/motion'

type Props = { message: string; actionLabel?: string; onAction?: () => void; onClose: () => void; duration?: number }

/**
 * Kurze Meldung über der Navigation, optional mit Aktion (z. B. „Rückgängig“).
 * Für die Ausblend-Animation in <AnimatePresence> einbetten.
 */
export default function Toast({ message, actionLabel, onAction, onClose, duration = 5000 }: Props) {
  useEffect(() => {
    const t = setTimeout(onClose, duration)
    return () => clearTimeout(t)
  }, [message, duration, onClose])

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-28 z-40 flex justify-center px-4 pb-[env(safe-area-inset-bottom)]">
      <motion.div
        role="status"
        className="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-2xl bg-night/95 px-5 py-3 text-white shadow-soft backdrop-blur"
        initial={{ opacity: 0, y: 24, scale: 0.92 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.96, transition: { duration: 0.18 } }}
        transition={spring.bouncy}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.6}
        onDragEnd={(_, info) => Math.abs(info.offset.x) > 80 && onClose()}
      >
        <span className="flex-1 font-bold">{message}</span>
        {actionLabel && (
          <motion.button whileTap={{ scale: 0.9 }} onClick={onAction} className="rounded-full bg-white/15 px-4 py-1.5 font-extrabold text-sunny">
            {actionLabel}
          </motion.button>
        )}
      </motion.div>
    </div>
  )
}
