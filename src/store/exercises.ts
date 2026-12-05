import { useMemo } from 'react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DEFAULT_EXERCISES } from '../data/exercises'
import type { Exercise } from '../data/types'

type ExerciseState = {
  /** selbst angelegte Übungen */
  custom: Exercise[]
  /** Änderungen an mitgelieferten Übungen */
  overrides: Record<string, Partial<Exercise>>
  /** gelöschte mitgelieferte Übungen */
  hidden: string[]
  save: (exercise: Exercise) => void
  remove: (id: string) => void
  /** gelöschte Übung zurückholen (Rückgängig) */
  undoRemove: (exercise: Exercise) => void
  restoreDefaults: () => void
}

const isDefault = (id: string) => DEFAULT_EXERCISES.some((e) => e.id === id)

export const useExerciseStore = create<ExerciseState>()(
  persist(
    (set) => ({
      custom: [],
      overrides: {},
      hidden: [],
      save: (exercise) =>
        set((s) => {
          if (isDefault(exercise.id)) {
            const { id, custom: _c, ...rest } = exercise
            return { overrides: { ...s.overrides, [id]: rest } }
          }
          const exists = s.custom.some((e) => e.id === exercise.id)
          const item = { ...exercise, custom: true }
          return { custom: exists ? s.custom.map((e) => (e.id === item.id ? item : e)) : [...s.custom, item] }
        }),
      remove: (id) =>
        set((s) =>
          isDefault(id)
            ? { hidden: [...s.hidden, id] }
            : { custom: s.custom.filter((e) => e.id !== id) },
        ),
      undoRemove: (exercise) =>
        set((s) =>
          isDefault(exercise.id)
            ? { hidden: s.hidden.filter((h) => h !== exercise.id) }
            : { custom: [...s.custom, exercise] },
        ),
      restoreDefaults: () => set({ overrides: {}, hidden: [] }),
    }),
    { name: 'slothy-exercises', version: 1 },
  ),
)

/** Alle sichtbaren Übungen (mitgelieferte inkl. Änderungen + eigene) */
export function useExercises(): Exercise[] {
  const custom = useExerciseStore((s) => s.custom)
  const overrides = useExerciseStore((s) => s.overrides)
  const hidden = useExerciseStore((s) => s.hidden)
  return useMemo(
    () => [
      ...DEFAULT_EXERCISES.filter((e) => !hidden.includes(e.id)).map((e) => ({ ...e, ...overrides[e.id] })),
      ...custom,
    ],
    [custom, overrides, hidden],
  )
}
