import { useEffect } from 'react'
import { useGoalStore } from '../store/goal'
import { useHistoryStore } from '../store/history'
import { useWorkoutStore } from '../store/workouts'
import { checkReminderNow, syncReminder } from '../lib/reminders'

/** Hält die Erinnerung aktuell und prüft pünktlich zur Ziel-Uhrzeit, solange die App offen ist. */
export function useGoalReminders() {
  const goal = useGoalStore((s) => s.goal)
  const sessions = useHistoryStore((s) => s.sessions)
  const workouts = useWorkoutStore((s) => s.workouts)
  const name = goal ? workouts.find((w) => w.id === goal.workoutId)?.name : undefined

  useEffect(() => {
    void syncReminder(goal, name, sessions)
  }, [goal, name, sessions])

  useEffect(() => {
    if (!goal?.remind) return
    const [h, m] = goal.time.split(':').map(Number)
    const at = new Date()
    at.setHours(h, m, 5, 0)
    const ms = at.getTime() - Date.now()
    // nur melden, wenn die App gerade im Hintergrund liegt – sonst sieht man Slothys Hinweis ja direkt
    const check = () => document.visibilityState === 'hidden' && void checkReminderNow()
    const t = ms > 0 ? setTimeout(check, ms) : undefined
    return () => clearTimeout(t)
  }, [goal])
}
