import { useEffect, useRef, type ReactNode } from 'react'
import { AnimatePresence, motion, useDragControls } from 'motion/react'
import { spring } from '../../lib/motion'

type Props = { open: boolean; onClose: () => void; title?: string; children: ReactNode }

/**
 * Fenster, das von unten hereinfedert (Bottom Sheet).
 * Am Griff oder Titel nach unten ziehen schließt es – wie am iPhone.
 */
export default function Sheet({ open, onClose, title, children }: Props) {
  const controls = useDragControls()
  // Inhalt beim Schließen festhalten, damit er während der Ausblend-Animation sichtbar bleibt
  const last = useRef<{ title?: string; children: ReactNode }>({ title, children })
  if (open) last.current = { title, children }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  const shown = last.current

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-30 flex items-end justify-center">
          <motion.div
            className="absolute inset-0 bg-night/40 backdrop-blur-[2px]"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={shown.title}
            className="relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-[2rem] bg-cream px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-soft landscape:max-w-xl"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={spring.sheet}
            drag="y"
            dragListener={false}
            dragControls={controls}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.05, bottom: 0.9 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 110 || info.velocity.y > 600) onClose()
            }}
          >
            <div
              className="sticky top-0 z-10 -mx-5 cursor-grab touch-none bg-cream px-5 pt-3 pb-1 active:cursor-grabbing"
              onPointerDown={(e) => controls.start(e)}
            >
              <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-sand" />
              {shown.title && <h2 className="mb-3 text-2xl font-black text-ink">{shown.title}</h2>}
            </div>
            {shown.children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
