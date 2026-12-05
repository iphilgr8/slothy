import type { Transition } from 'motion/react'

/** Federn im iOS-Stil: schnell, weich, mit einem Hauch Überschwingen */
export const spring = {
  /** Standard für Ein-/Ausblenden, Seiten, Karten */
  soft: { type: 'spring', stiffness: 380, damping: 32, mass: 0.9 },
  /** verspielt, leichtes Nachfedern (Buttons, Badges) */
  bouncy: { type: 'spring', stiffness: 520, damping: 22 },
  /** Bottom Sheet */
  sheet: { type: 'spring', stiffness: 420, damping: 40 },
} satisfies Record<string, Transition>

/** kurzes Antippen-Feedback (Android vibriert, iPhone ignoriert es) */
export const haptic = (ms = 8) => {
  try {
    navigator.vibrate?.(ms)
  } catch {
    /* nicht unterstützt */
  }
}
