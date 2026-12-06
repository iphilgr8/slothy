import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { makeId } from '../lib/format'

/** Ein abgeschlossenes Training (Grundlage für Streak, Kalender und Slothy-Level) */
export type Session = {
  id: string
  workoutId: string
  name: string
  /** Zeitpunkt des Abschlusses (ISO) */
  finishedAt: string
  /** tatsächliche Dauer in Sekunden */
  seconds: number
  /** Anzahl absolvierter Übungen (inkl. Runden) */
  exercises: number
}

type HistoryState = {
  sessions: Session[]
  add: (s: Omit<Session, 'id' | 'finishedAt'>) => Session
  remove: (id: string) => void
  /** gelöschten Eintrag zurückholen */
  restore: (s: Session) => void
}

const byDate = (a: Session, b: Session) => a.finishedAt.localeCompare(b.finishedAt)

export const useHistoryStore = create<HistoryState>()(
  persist(
    (set) => ({
      sessions: [],
      add: (s) => {
        const session = { ...s, id: makeId('s'), finishedAt: new Date().toISOString() }
        set((st) => ({ sessions: [...st.sessions, session] }))
        return session
      },
      remove: (id) => set((st) => ({ sessions: st.sessions.filter((x) => x.id !== id) })),
      restore: (s) => set((st) => ({ sessions: [...st.sessions, s].sort(byDate) })),
    }),
    { name: 'slothy-history', version: 1 },
  ),
)
