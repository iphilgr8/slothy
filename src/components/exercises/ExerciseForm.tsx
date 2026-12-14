import { useRef, useState, type FormEvent } from 'react'
import type { Category, Exercise, Measure } from '../../data/types'
import { CATEGORIES, CATEGORY_ORDER } from '../../data/types'
import { makeId } from '../../lib/format'
import { resizeImage } from '../../lib/image'
import ExerciseIcon, { CATEGORY_BG, EXERCISE_POSES } from '../ExerciseIcon'
import Button from '../ui/Button'
import Chip from '../ui/Chip'
import Segmented from '../ui/Segmented'
import Stepper from '../ui/Stepper'
import TextArea from '../ui/TextArea'
import TextField from '../ui/TextField'
import { CameraIcon, ClockIcon, NoneIcon, RepeatIcon, SidesIcon } from '../icons'
import Switch from '../ui/Switch'

type Props = { initial?: Partial<Exercise>; onSave: (e: Exercise) => void; onCancel: () => void }

type Look = { kind: 'none' } | { kind: 'icon'; icon: string } | { kind: 'image'; image: string }

function initialLook(e?: Partial<Exercise>): Look {
  if (e?.image) return { kind: 'image', image: e.image }
  if (e?.icon) return { kind: 'icon', icon: e.icon }
  return e?.id ? { kind: 'none' } : { kind: 'icon', icon: 'stehen' }
}

export default function ExerciseForm({ initial, onSave, onCancel }: Props) {
  const [name, setName] = useState(initial?.name ?? '')
  const [category, setCategory] = useState<Category>(initial?.category ?? 'ruecken')
  const [measure, setMeasure] = useState<Measure>(initial?.measure ?? 'time')
  const [duration, setDuration] = useState(initial?.duration ?? 45)
  const [reps, setReps] = useState(initial?.reps ?? 12)
  const [sides, setSides] = useState(initial?.sides ?? false)
  const [instructions, setInstructions] = useState(initial?.instructions ?? '')
  const [look, setLook] = useState<Look>(() => initialLook(initial))
  const [imageError, setImageError] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  const pickImage = async (file?: File) => {
    if (!file) return
    try {
      setImageError(false)
      setLook({ kind: 'image', image: await resizeImage(file) })
    } catch {
      setImageError(true)
    }
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    onSave({
      id: initial?.id ?? makeId('ex'),
      name: name.trim(),
      category,
      measure,
      duration,
      reps,
      sides: sides || undefined,
      instructions: instructions.trim(),
      icon: look.kind === 'icon' ? look.icon : undefined,
      image: look.kind === 'image' ? look.image : undefined,
      video: initial?.video,
      custom: initial?.custom ?? !initial?.id,
    })
  }

  const tile = (selected: boolean) =>
    `flex aspect-square items-center justify-center rounded-full press ${selected ? 'ring-4 ring-forest' : ''}`

  return (
    <form onSubmit={submit} className="space-y-5">
      <TextField label="Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="z. B. Schulterblatt-Ziehen" required />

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

      <div className="space-y-3">
        <span className="block text-sm font-bold">Art der Übung</span>
        <Segmented
          label="Art der Übung"
          value={measure}
          onChange={setMeasure}
          options={[
            { value: 'time', label: 'Dauer', icon: <ClockIcon size={22} /> },
            { value: 'reps', label: 'Wiederholungen', icon: <RepeatIcon size={22} /> },
          ]}
        />
        {measure === 'time' ? (
          <Stepper label="Dauer" value={duration} onChange={setDuration} min={5} max={600} step={5} unit="s" />
        ) : (
          <Stepper label="Wiederholungen" value={reps} onChange={setReps} min={1} max={100} unit="×" />
        )}
        <div className="flex items-center gap-3 rounded-3xl bg-card p-3 pl-4 ring-2 ring-sand">
          <SidesIcon size={22} className="shrink-0 text-forest" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-extrabold text-ink">Links und rechts</p>
            <p className="text-xs text-bark">Im Training erst links, dann Seitenwechsel, dann rechts. {measure === 'reps' ? 'Wiederholungen' : 'Dauer'} gilt je Seite.</p>
          </div>
          <Switch checked={sides} onChange={setSides} label="Links und rechts" />
        </div>
      </div>

      <TextArea label="Anleitung" value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="Kurz beschreiben, wie die Übung geht." />

      <div>
        <span className="mb-1.5 block text-sm font-bold">Bild</span>
        <div className="grid grid-cols-6 gap-2">
          <button type="button" onClick={() => setLook({ kind: 'none' })} className={`${tile(look.kind === 'none')} bg-card text-bark ring-2 ring-sand`} aria-label="Kein Bild">
            <NoneIcon size={22} />
          </button>
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            className={`${tile(look.kind === 'image')} overflow-hidden bg-coral-soft text-coral-dark`}
            aria-label="Foto aus Galerie oder Kamera"
          >
            {look.kind === 'image' ? <img src={look.image} alt="" className="h-full w-full object-cover" /> : <CameraIcon size={22} />}
          </button>
          {Object.keys(EXERCISE_POSES).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setLook({ kind: 'icon', icon: key })}
              aria-label={`Icon ${key}`}
              className={tile(look.kind === 'icon' && look.icon === key)}
              style={{ background: CATEGORY_BG[category] }}
            >
              <ExerciseIcon icon={key} category={category} size={48} className="h-auto w-full" />
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-bark">
          {imageError ? 'Das Bild konnte nicht geladen werden – probier ein anderes.' : 'Kamera-Symbol: Foto aus der Galerie wählen oder neu aufnehmen.'}
        </p>
        <input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={(e) => pickImage(e.target.files?.[0])} />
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
