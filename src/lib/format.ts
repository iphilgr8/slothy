import type { Exercise } from '../data/types'

/** 45 → "45 s", 90 → "1:30 min" */
export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds} s`
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return s === 0 ? `${m} min` : `${m}:${String(s).padStart(2, '0')} min`
}

/** "45 s" oder "12 Wdh." je nach Übungsart */
export function formatAmount(e: Pick<Exercise, 'measure' | 'duration' | 'reps' | 'sides'>): string {
  const base = e.measure === 'reps' ? `${e.reps ?? 10} Wdh.` : formatDuration(e.duration)
  return e.sides ? `${base} je Seite` : base
}

/** Einfache ID – crypto.randomUUID gibt es im WLAN-Test (http) nicht */
export function makeId(prefix = 'x'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}
