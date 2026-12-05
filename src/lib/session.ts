import type { ResolvedItem } from './workout'

export type Step =
  | { kind: 'ready'; seconds: number; next: ResolvedItem }
  | { kind: 'work'; item: ResolvedItem; round: number; index: number }
  | { kind: 'rest'; seconds: number; next: ResolvedItem; round: number }

/** Ablauf eines Trainings: Bereit machen → Übung → Pause → Übung … über alle Runden */
export function buildSteps(items: ResolvedItem[], rest: number, rounds: number): Step[] {
  if (items.length === 0) return []
  const steps: Step[] = [{ kind: 'ready', seconds: 5, next: items[0] }]
  for (let r = 1; r <= rounds; r++) {
    items.forEach((item, index) => {
      steps.push({ kind: 'work', item, round: r, index })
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
