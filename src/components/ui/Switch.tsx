import { motion } from 'motion/react'
import { spring } from '../../lib/motion'

type Props = { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }

/** An/Aus-Schalter */
export default function Switch({ checked, onChange, label, disabled }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full p-1 transition-colors disabled:opacity-40 ${checked ? 'justify-end bg-forest' : 'justify-start bg-sand'}`}
    >
      <motion.span layout transition={spring.bouncy} className="h-6 w-6 rounded-full bg-white shadow-soft" />
    </button>
  )
}
