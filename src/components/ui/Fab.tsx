import { createPortal } from 'react-dom'
import { motion } from 'motion/react'
import { PlusIcon } from '../icons'
import { haptic, spring } from '../../lib/motion'

type Props = { label: string; onClick: () => void }

/**
 * Runder schwebender Plus-Button unten rechts über der Navigation.
 * Wird direkt in <body> gezeichnet: Innerhalb der Seite würde er beim Seitenwechsel
 * (Seite wird verschoben/skaliert) mitwandern und „hüpfen“.
 */
export default function Fab({ label, onClick }: Props) {
  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 bottom-28 z-20 mx-auto flex max-w-md justify-end px-5 landscape:bottom-20 landscape:max-w-3xl">
      <motion.button
        aria-label={label}
        title={label}
        onClick={() => {
          haptic()
          onClick()
        }}
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1, transition: { ...spring.soft, delay: 0.08 } }}
        whileTap={{ scale: 0.9 }}
        transition={spring.soft}
        className="pointer-events-auto flex h-16 w-16 items-center justify-center rounded-full bg-coral text-white shadow-soft hover:bg-coral-dark"
      >
        <PlusIcon size={30} />
      </motion.button>
    </div>,
    document.body,
  )
}
