import { useState, type FormEvent } from 'react'
import type { Category, Exercise } from '../../data/types'
import { CATEGORIES, CATEGORY_ORDER } from '../../data/types'
import { makeId } from '../../lib/format'
import ExerciseIcon, { EXERCISE_POSES } from '../ExerciseIcon'
import Button from '../ui/Button'
import Chip from '../ui/Chip'
import Stepper from '../ui/Stepper'
import TextArea from '../ui/TextArea'
import TextField from '../ui/TextField'

type Props = { initial?: Exercise; onSave: (e: Exercise) => void; onCancel: () => void }

export default function ExerciseForm({ initial, onSave, onCancel }: Props) {
  const [name, setName] = useState(initial?.name ?? '')
  const [category, setCategory] = useState<Category>(initial?.category ?? 'ruecken')
  const [duration, setDuration] = useState(initial?.duration ?? 45)
  const [instructions, setInstructions] = useState(initial?.instructions ?? '')
  const [icon, setIcon] = useState(initial?.icon ?? 'stehen')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    onSave({
      id: initial?.id ?? makeId('ex'),
      name: name.trim(),
      category,
      duration,
      instructions: instructions.trim(),
      icon,
      custom: initial?.custom ?? !initial,
    })
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <TextField label="Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="z. B. Schulterblatt-Ziehen" required autoFocus={!initial} />

      <div>
        <span className="mb-1.5 block text-sm font-bold">Kategorie</span>
        <div className="flex flex-wrap gap-2">
          {CATEGORY_ORDER.map((c) => (
            <Chip key={c} tone={CATEGORIES[c].tone} selected={category === c} onClick={() => setCategory(c)}>
              {CATEGORIES[c].label}
            </Chip>
          ))}
        </div>
      </div>

      <Stepper label="Dauer" value={duration} onChange={setDuration} min={5} max={600} step={5} unit="s" />

      <TextArea label="Anleitung" value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="Kurz beschreiben, wie die Übung geht." />

      <div>
        <span className="mb-1.5 block text-sm font-bold">Icon</span>
        <div className="grid grid-cols-6 gap-2">
          {Object.keys(EXERCISE_POSES).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setIcon(key)}
              aria-label={`Icon ${key}`}
              className={`rounded-full transition active:scale-90 ${icon === key ? 'ring-4 ring-forest' : ''}`}
            >
              <ExerciseIcon icon={key} category={category} size={48} className="h-auto w-full" />
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="button" variant="secondary" fullWidth onClick={onCancel}>
          Abbrechen
        </Button>
        <Button type="submit" fullWidth disabled={!name.trim()}>
          Speichern
        </Button>
      </div>
    </form>
  )
}
