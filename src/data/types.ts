import type { ChipTone } from '../components/ui/Chip'

export type Category = 'ruecken' | 'core' | 'mobilisation' | 'dehnen'

export const CATEGORIES: Record<Category, { label: string; tone: ChipTone }> = {
  ruecken: { label: 'Rücken', tone: 'forest' },
  core: { label: 'Core', tone: 'coral' },
  mobilisation: { label: 'Mobilisation', tone: 'sky' },
  dehnen: { label: 'Dehnen', tone: 'sunny' },
}

export const CATEGORY_ORDER: Category[] = ['ruecken', 'core', 'mobilisation', 'dehnen']

/** Zeit (Countdown) oder Wiederholungen (bestätigen mit „Fertig“) */
export type Measure = 'time' | 'reps'

export type Exercise = {
  id: string
  name: string
  category: Category
  /** Standard: 'time' */
  measure?: Measure
  /** Standarddauer in Sekunden (bei measure 'time') */
  duration: number
  /** Anzahl Wiederholungen (bei measure 'reps') */
  reps?: number
  /** kurze Anleitung, 2–3 Sätze */
  instructions: string
  /** Schlüssel des Icons aus EXERCISE_POSES; leer = kein Icon */
  icon?: string
  /** eigenes Bild (verkleinert, als data-URL) – hat Vorrang vor icon */
  image?: string
  /** true = vom Nutzer angelegt */
  custom?: boolean
}

/** Eine Übung innerhalb eines Trainingsplans */
export type WorkoutItem = {
  /** eindeutig im Plan (dieselbe Übung darf mehrfach vorkommen) */
  uid: string
  exerciseId: string
  /** Sekunden bzw. Wiederholungen – je nach Art der Übung; leer = Standard der Übung */
  amount?: number
}

export type Workout = {
  id: string
  name: string
  items: WorkoutItem[]
  /** Pause zwischen den Übungen in Sekunden */
  rest: number
  /** Anzahl Runden (Zirkel) */
  rounds: number
}
