import type { Exercise, Workout, WorkoutItem } from '../data/types'

/** kurze Pause zum Seitenwechsel bei Übungen für links und rechts */
export const SWITCH_SECONDS = 5

export type ResolvedItem = WorkoutItem & { exercise: Exercise; amount: number }

/** Verknüpft die Einträge eines Plans mit den Übungen. Gelöschte Übungen fallen heraus. */
export function resolveItems(items: WorkoutItem[], exercises: Exercise[]): ResolvedItem[] {
  const byId = new Map(exercises.map((e) => [e.id, e]))
  return items.flatMap((it) => {
    const exercise = byId.get(it.exerciseId)
    if (!exercise) return []
    return [{ ...it, exercise, amount: it.amount ?? defaultAmount(exercise) }]
  })
}

export const defaultAmount = (e: Exercise) => (e.measure === 'reps' ? (e.reps ?? 10) : e.duration)

/** grobe Schätzung: Wiederholung ≈ 3 s */
export function estimateSeconds(items: ResolvedItem[], rest: number, rounds: number): number {
  if (items.length === 0) return 0
  const work = items.reduce(
    (sum, it) => sum + (it.exercise.measure === 'reps' ? it.amount * 3 : it.amount) * (it.exercise.sides ? 2 : 1) + (it.exercise.sides ? SWITCH_SECONDS : 0),
    0,
  )
  const pauses = items.length * rounds - 1
  return work * rounds + Math.max(0, pauses) * rest
}

/** 754 → "ca. 13 min" */
export function formatEstimate(seconds: number): string {
  if (seconds < 60) return `ca. ${seconds} s`
  return `ca. ${Math.round(seconds / 60)} min`
}

export const workoutSummary = (w: Workout, items: ResolvedItem[]) =>
  `${items.length} ${items.length === 1 ? 'Übung' : 'Übungen'}${w.rounds > 1 ? ` · ${w.rounds} Runden` : ''} · ${formatEstimate(estimateSeconds(items, w.rest, w.rounds))}`
