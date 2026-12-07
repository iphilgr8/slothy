import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DEFAULT_WORKOUTS, PILATES_WORKOUT } from '../data/workouts'
import type { Workout } from '../data/types'

type WorkoutState = {
  workouts: Workout[]
  save: (workout: Workout) => void
  remove: (id: string) => void
  /** gelöschten Plan an alter Stelle zurückholen */
  undoRemove: (workout: Workout, index: number) => void
}

export const useWorkoutStore = create<WorkoutState>()(
  persist(
    (set) => ({
      workouts: DEFAULT_WORKOUTS,
      save: (w) =>
        set((s) => ({
          workouts: s.workouts.some((x) => x.id === w.id) ? s.workouts.map((x) => (x.id === w.id ? w : x)) : [...s.workouts, w],
        })),
      remove: (id) => set((s) => ({ workouts: s.workouts.filter((w) => w.id !== id) })),
      undoRemove: (w, index) =>
        set((s) => {
          const list = [...s.workouts]
          list.splice(Math.min(index, list.length), 0, w)
          return { workouts: list }
        }),
    }),
    {
      name: 'slothy-workouts',
      version: 2,
      // neue mitgelieferte Trainings bei bestehenden Nutzern ergänzen
      migrate: (persisted, version) => {
        const state = persisted as Pick<WorkoutState, 'workouts'>
        if (version < 2 && !state.workouts.some((w) => w.id === PILATES_WORKOUT.id)) {
          state.workouts = [...state.workouts, PILATES_WORKOUT]
        }
        return state as WorkoutState
      },
    },
  ),
)
