import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * Trainingsziel: ein ausgewähltes Training an festen Wochentagen zu einer Uhrzeit.
 * Wochentage: 0 = Montag … 6 = Sonntag.
 */
export type Goal = {
  workoutId: string
  days: number[]
  /** Uhrzeit 'HH:MM' */
  time: string
  /** Erinnerung per Benachrichtigung */
  remind: boolean
}

type GoalState = {
  goal: Goal | null
  setGoal: (g: Goal) => void
  clear: () => void
}

export const useGoalStore = create<GoalState>()(
  persist(
    (set) => ({
      goal: null,
      setGoal: (goal) => set({ goal }),
      clear: () => set({ goal: null }),
    }),
    { name: 'slothy-goal', version: 1 },
  ),
)
