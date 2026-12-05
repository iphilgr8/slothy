import type { Exercise } from '../../data/types'
import { CATEGORIES } from '../../data/types'
import { formatAmount } from '../../lib/format'
import ExerciseAvatar from './ExerciseAvatar'

type Props = { exercise: Exercise; onClick: () => void }

export default function ExerciseCard({ exercise, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-4 rounded-3xl bg-white p-3 pr-5 text-left shadow-soft transition active:scale-[0.98]"
    >
      <ExerciseAvatar exercise={exercise} size={56} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-extrabold text-ink">{exercise.name}</p>
        <p className="text-sm text-bark">
          {CATEGORIES[exercise.category].label} · {formatAmount(exercise)}
          {exercise.custom && ' · eigene'}
        </p>
      </div>
    </button>
  )
}
