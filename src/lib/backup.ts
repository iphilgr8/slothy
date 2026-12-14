import { useExerciseStore } from '../store/exercises'
import { useWorkoutStore } from '../store/workouts'
import { useHistoryStore } from '../store/history'
import { useGoalStore, type Goal } from '../store/goal'

/**
 * Sicherung aller Slothy-Daten als JSON-Datei.
 * Gedacht für den Umzug auf eine neue Adresse oder ein neues Handy,
 * denn alle Daten liegen nur im Browser (localStorage) und gehören zur Adresse.
 */
const FORMAT = 'slothy-backup'
const VERSION = 1

type Backup = {
  format: typeof FORMAT
  version: number
  createdAt: string
  exercises: { custom: unknown[]; overrides: Record<string, unknown>; hidden: string[] }
  workouts: { workouts: unknown[] }
  history: { sessions: unknown[] }
  /** Trainingsziel (seit Ziel-Funktion; ältere Sicherungen haben keins) */
  goal?: Goal | null
}

export function createBackup(): Backup {
  const ex = useExerciseStore.getState()
  return {
    format: FORMAT,
    version: VERSION,
    createdAt: new Date().toISOString(),
    exercises: { custom: ex.custom, overrides: ex.overrides, hidden: ex.hidden },
    workouts: { workouts: useWorkoutStore.getState().workouts },
    history: { sessions: useHistoryStore.getState().sessions },
    goal: useGoalStore.getState().goal,
  }
}

/** Lädt die Sicherung als Datei herunter (Android: Ordner „Downloads“). */
export function downloadBackup() {
  const data = createBackup()
  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `slothy-sicherung-${data.createdAt.slice(0, 10)}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export type BackupSummary = { sessions: number; workouts: number; customExercises: number; createdAt: string }

const isArr = Array.isArray
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !isArr(v)

/** Liest und prüft eine Sicherungsdatei. Wirft einen verständlichen Fehler, wenn sie nicht passt. */
export async function readBackup(file: File): Promise<{ backup: Backup; summary: BackupSummary }> {
  let data: unknown
  try {
    data = JSON.parse(await file.text())
  } catch {
    throw new Error('Die Datei ist keine Slothy-Sicherung.')
  }
  if (!isObj(data) || data.format !== FORMAT) throw new Error('Die Datei ist keine Slothy-Sicherung.')
  if (typeof data.version !== 'number' || data.version > VERSION) throw new Error('Diese Sicherung stammt aus einer neueren Slothy-Version.')
  const { exercises: ex, workouts: wo, history: hi } = data
  if (!isObj(ex) || !isArr(ex.custom) || !isObj(ex.overrides) || !isArr(ex.hidden) || !isObj(wo) || !isArr(wo.workouts) || !isObj(hi) || !isArr(hi.sessions)) {
    throw new Error('Die Sicherung ist unvollständig oder beschädigt.')
  }
  const backup = data as Backup
  return {
    backup,
    summary: {
      sessions: hi.sessions.length,
      workouts: wo.workouts.length,
      customExercises: ex.custom.length,
      createdAt: typeof data.createdAt === 'string' ? data.createdAt : '',
    },
  }
}

/** Ersetzt alle Daten durch die Sicherung (die Stores speichern sich danach selbst). */
export function restoreBackup(backup: Backup) {
  useExerciseStore.setState(backup.exercises as Partial<ReturnType<typeof useExerciseStore.getState>>)
  useWorkoutStore.setState(backup.workouts as Partial<ReturnType<typeof useWorkoutStore.getState>>)
  useHistoryStore.setState(backup.history as Partial<ReturnType<typeof useHistoryStore.getState>>)
  if (backup.goal !== undefined) useGoalStore.setState({ goal: isObj(backup.goal) ? backup.goal : null })
}
