import type { Session } from '../store/history'

/** Startwerte aus CLAUDE.md – hier zentral anpassbar */
export const LEVEL_RULES = {
  perWorkout: 8,
  decayPerDay: 5,
  /** ab dem wievielten trainingsfreien Tag Punkte abgezogen werden */
  decayFromDay: 2,
  max: 100,
}

/** lokales Datum als 'JJJJ-MM-TT' */
export const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** Fitnesspunkte 0–100: Tag für Tag vom ersten Training bis heute nachgerechnet */
export function fitnessPoints(sessions: Session[], today = new Date()): number {
  if (sessions.length === 0) return 0
  const perDay = new Map<string, number>()
  for (const s of sessions) {
    const k = dayKey(new Date(s.finishedAt))
    perDay.set(k, (perDay.get(k) ?? 0) + 1)
  }
  const first = new Date(Math.min(...sessions.map((s) => +new Date(s.finishedAt))))
  const day = new Date(first.getFullYear(), first.getMonth(), first.getDate())
  const end = dayKey(today)
  let points = 0
  let gap = 0
  for (;;) {
    const k = dayKey(day)
    const n = perDay.get(k) ?? 0
    if (n > 0) {
      points += n * LEVEL_RULES.perWorkout
      gap = 0
    } else if (++gap >= LEVEL_RULES.decayFromDay) points -= LEVEL_RULES.decayPerDay
    points = Math.max(0, Math.min(LEVEL_RULES.max, points))
    if (k === end) break
    day.setDate(day.getDate() + 1)
  }
  return points
}

export const levelFor = (points: number) => Math.min(5, Math.floor(points / 20) + 1)
