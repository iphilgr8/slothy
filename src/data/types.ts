import type { ChipTone } from '../components/ui/Chip'

export type Category = 'ruecken' | 'core' | 'mobilisation' | 'dehnen'

export const CATEGORIES: Record<Category, { label: string; tone: ChipTone }> = {
  ruecken: { label: 'Rücken', tone: 'forest' },
  core: { label: 'Core', tone: 'coral' },
  mobilisation: { label: 'Mobilisation', tone: 'sky' },
  dehnen: { label: 'Dehnen', tone: 'sunny' },
}

export const CATEGORY_ORDER: Category[] = ['ruecken', 'core', 'mobilisation', 'dehnen']

export type Exercise = {
  id: string
  name: string
  category: Category
  /** Standarddauer in Sekunden */
  duration: number
  /** kurze Anleitung, 2–3 Sätze */
  instructions: string
  /** Schlüssel des Icons aus EXERCISE_POSES */
  icon: string
  /** true = vom Nutzer angelegt */
  custom?: boolean
}
