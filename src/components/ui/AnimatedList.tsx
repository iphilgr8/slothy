import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { spring } from '../../lib/motion'

type Props<T> = { items: T[]; getKey: (item: T) => string; render: (item: T, index: number) => ReactNode; className?: string }

/**
 * Liste, deren Einträge beim ersten Anzeigen nacheinander hereinfedern
 * und beim Löschen/Filtern weich zusammenrücken.
 */
export default function AnimatedList<T>({ items, getKey, render, className = '' }: Props<T>) {
  return (
    <div className={`relative ${className}`}>
      <AnimatePresence mode="popLayout">
        {items.map((item, i) => (
          <motion.div
            key={getKey(item)}
            layout
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { ...spring.soft, delay: Math.min(i, 8) * 0.035 } }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.18 } }}
            transition={spring.soft}
          >
            {render(item, i)}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
