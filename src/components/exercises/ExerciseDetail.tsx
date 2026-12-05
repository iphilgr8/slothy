import { useState } from 'react'
import type { Exercise } from '../../data/types'
import { CATEGORIES } from '../../data/types'
import { formatDuration } from '../../lib/format'
import ExerciseIcon from '../ExerciseIcon'
import Button from '../ui/Button'
import Chip from '../ui/Chip'
import { ClockIcon, EditIcon, TrashIcon } from '../icons'

type Props = { exercise: Exercise; onEdit: () => void; onDelete: () => void }

export default function ExerciseDetail({ exercise, onEdit, onDelete }: Props) {
  const [confirm, setConfirm] = useState(false)
  const cat = CATEGORIES[exercise.category]
  return (
    <div>
      <div className="flex flex-col items-center text-center">
        <ExerciseIcon icon={exercise.icon} category={exercise.category} size={140} className="animate-pop-in" />
        <h2 className="mt-4 text-2xl font-black text-ink">{exercise.name}</h2>
        <div className="mt-2 flex items-center gap-2">
          <Chip tone={cat.tone}>{cat.label}</Chip>
          <span className="flex items-center gap-1 text-sm font-bold text-bark">
            <ClockIcon size={18} /> {formatDuration(exercise.duration)}
          </span>
        </div>
      </div>
      <p className="mt-5 rounded-3xl bg-white p-5 leading-relaxed shadow-soft">{exercise.instructions}</p>

      <div className="mt-5 flex gap-3">
        <Button variant="secondary" fullWidth icon={<EditIcon size={20} />} onClick={onEdit}>
          Bearbeiten
        </Button>
        {confirm ? (
          <Button variant="accent" fullWidth onClick={onDelete}>
            Wirklich löschen?
          </Button>
        ) : (
          <Button variant="danger" fullWidth icon={<TrashIcon size={20} />} onClick={() => setConfirm(true)}>
            Löschen
          </Button>
        )}
      </div>
    </div>
  )
}
