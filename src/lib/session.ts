import { SWITCH_SECONDS, type ResolvedItem } from './workout'

export type Side = 'links' | 'rechts'

export type Step =
  | { kind: 'ready'; seconds: number; next: ResolvedItem }
  | { kind: 'work'; item: ResolvedItem; round: number; index: number; side?: Side }
  | { kind: 'rest'; seconds: number; next: ResolvedItem; round: number }
  /** Seitenwechsel zwischen links und rechts */
  | { kind: 'switch'; seconds: number; next: ResolvedItem; round: number }

/** Ablauf eines Trainings: Bereit machen → Übung (ggf. links, Wechsel, rechts) → Pause → … über alle Runden */
export function buildSteps(items: ResolvedItem[], rest: number, rounds: number): Step[] {
  if (items.length === 0) return []
  const steps: Step[] = [{ kind: 'ready', seconds: 5, next: items[0] }]
  for (let r = 1; r <= rounds; r++) {
    items.forEach((item, index) => {
      if (item.exercise.sides) {
        steps.push({ kind: 'work', item, round: r, index, side: 'links' })
        steps.push({ kind: 'switch', seconds: SWITCH_SECONDS, next: item, round: r })
        steps.push({ kind: 'work', item, round: r, index, side: 'rechts' })
      } else {
        steps.push({ kind: 'work', item, round: r, index })
      }
      const isLast = r === rounds && index === items.length - 1
      if (!isLast && rest > 0) {
        const next = index + 1 < items.length ? items[index + 1] : items[0]
        steps.push({ kind: 'rest', seconds: rest, next, round: index + 1 < items.length ? r : r + 1 })
      }
    })
  }
  return steps
}

/** Dauer eines Schritts in Sekunden; null = ohne Countdown (Wiederholungen, mit „Fertig“) */
export function stepSeconds(step: Step): number | null {
  if (step.kind === 'work') return step.item.exercise.measure === 'reps' ? null : step.item.amount
  return step.seconds
}

/** zählt als eigene Übung (die rechte Seite gehört zur linken) */
export const countsAsExercise = (s: Step) => s.kind === 'work' && s.side !== 'rechts'
