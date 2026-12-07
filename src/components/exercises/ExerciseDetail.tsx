import type { Exercise } from '../../data/types'
import { CATEGORIES } from '../../data/types'
import { formatAmount } from '../../lib/format'
import ExerciseAvatar from './ExerciseAvatar'
import VideoClip from './VideoClip'
import Button from '../ui/Button'
import Chip from '../ui/Chip'
import { ClockIcon, EditIcon, RepeatIcon, TrashIcon } from '../icons'

type Props = { exercise: Exercise; onEdit: () => void; onDelete: () => void }

export default function ExerciseDetail({ exercise, onEdit, onDelete }: Props) {
  const cat = CATEGORIES[exercise.category]
  return (
    <div>
      <div className="flex flex-col items-center text-center">
        <ExerciseAvatar exercise={exercise} size={140} className="animate-pop-in" />
        <h2 className="mt-4 text-2xl font-black text-ink">{exercise.name}</h2>
        <div className="mt-2 flex items-center gap-2">
          <Chip tone={cat.tone}>{cat.label}</Chip>
          <span className="flex items-center gap-1 text-sm font-bold text-bark">
            {exercise.measure === 'reps' ? <RepeatIcon size={22} /> : <ClockIcon size={22} />} {formatAmount(exercise)}
          </span>
        </div>
      </div>
      {exercise.instructions && <p className="mt-5 rounded-3xl bg-white p-5 leading-relaxed shadow-soft">{exercise.instructions}</p>}
      {exercise.video && <VideoClip video={exercise.video} className="mt-5" />}

      <div className="mt-5 flex gap-3">
        <Button variant="danger" fullWidth icon={<TrashIcon size={20} />} onClick={onDelete}>
          Löschen
        </Button>
        <Button fullWidth icon={<EditIcon size={20} />} onClick={onEdit}>
          Bearbeiten
        </Button>
      </div>
    </div>
  )
}
