import type { Workout } from '../../data/types'
import type { ResolvedItem } from '../../lib/workout'
import { workoutSummary } from '../../lib/workout'
import ExerciseAvatar from '../exercises/ExerciseAvatar'
import IconButton from '../ui/IconButton'
import { PlayIcon } from '../icons'

type Props = { workout: Workout; items: ResolvedItem[]; onOpen: () => void; onStart: () => void }

export default function WorkoutCard({ workout, items, onOpen, onStart }: Props) {
  const preview = items.slice(0, 5)
  return (
    <div className="flex items-center gap-3 rounded-3xl bg-white p-4 shadow-soft">
      <button onClick={onOpen} className="min-w-0 flex-1 text-left transition active:scale-[0.98]">
        <p className="truncate text-lg font-extrabold text-ink">{workout.name}</p>
        <p className="text-sm text-bark">{workoutSummary(workout, items)}</p>
        <div className="mt-3 flex -space-x-2">
          {preview.map((it) => (
            <ExerciseAvatar key={it.uid} exercise={it.exercise} size={34} className="ring-2 ring-white" />
          ))}
          {items.length > preview.length && (
            <span className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-sand text-xs font-extrabold text-bark-dark ring-2 ring-white">
              +{items.length - preview.length}
            </span>
          )}
        </div>
      </button>
      <IconButton label={`${workout.name} starten`} tone="forest" size="lg" icon={<PlayIcon size={28} />} onClick={onStart} disabled={items.length === 0} />
    </div>
  )
}
