import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import type { Workout, WorkoutItem } from '../data/types'
import { useExercises } from '../store/exercises'
import { useWorkoutStore } from '../store/workouts'
import { resolveItems, workoutSummary, type ResolvedItem } from '../lib/workout'
import { makeId } from '../lib/format'
import TextField from '../components/ui/TextField'
import Stepper from '../components/ui/Stepper'
import Button from '../components/ui/Button'
import IconButton from '../components/ui/IconButton'
import Sheet from '../components/ui/Sheet'
import ExerciseAvatar from '../components/exercises/ExerciseAvatar'
import ExercisePicker from '../components/workouts/ExercisePicker'
import { ArrowDownIcon, ArrowUpIcon, BackIcon, CheckIcon, CloseIcon, PlusIcon } from '../components/icons'

const emptyWorkout = (): Workout => ({ id: makeId('w'), name: '', items: [], rest: 15, rounds: 1 })

export default function WorkoutEditPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const exercises = useExercises()
  const { workouts, save } = useWorkoutStore()
  const existing = workouts.find((w) => w.id === id)
  const [draft, setDraft] = useState<Workout>(() => existing ?? emptyWorkout())
  const [picking, setPicking] = useState(false)

  const items = useMemo(() => resolveItems(draft.items, exercises), [draft.items, exercises])
  const missing = draft.items.length - items.length
  const set = (patch: Partial<Workout>) => setDraft((d) => ({ ...d, ...patch }))
  const setItems = (fn: (list: WorkoutItem[]) => WorkoutItem[]) => setDraft((d) => ({ ...d, items: fn(d.items) }))

  const move = (uid: string, dir: -1 | 1) =>
    setItems((list) => {
      const i = list.findIndex((x) => x.uid === uid)
      const j = i + dir
      if (i < 0 || j < 0 || j >= list.length) return list
      const copy = [...list]
      ;[copy[i], copy[j]] = [copy[j], copy[i]]
      return copy
    })

  const canSave = draft.name.trim() !== '' && items.length > 0
  const onSave = () => {
    save({ ...draft, name: draft.name.trim(), items: draft.items.filter((it) => items.some((r) => r.uid === it.uid)) })
    navigate('/trainings')
  }

  if (id !== 'neu' && !existing) {
    return (
      <div className="text-center text-bark">
        <p className="mb-4">Dieses Training gibt es nicht mehr.</p>
        <Button variant="secondary" onClick={() => navigate('/trainings')}>Zurück zu den Trainings</Button>
      </div>
    )
  }

  return (
    <div>
      <header className="mb-6 flex items-center gap-3">
        <IconButton label="Zurück" icon={<BackIcon />} onClick={() => navigate('/trainings')} />
        <h1 className="text-2xl font-black tracking-tight text-ink">{existing ? 'Training bearbeiten' : 'Neues Training'}</h1>
      </header>

      <TextField label="Name" value={draft.name} onChange={(e) => set({ name: e.target.value })} placeholder="z. B. Rücken am Abend" maxLength={40} />

      <div className="mt-4 grid gap-3 landscape:grid-cols-2">
        <Stepper label="Pause zwischen Übungen" value={draft.rest} onChange={(rest) => set({ rest })} min={0} max={120} step={5} unit="s" />
        <Stepper label="Runden" value={draft.rounds} onChange={(rounds) => set({ rounds })} min={1} max={10} />
      </div>

      <div className="mt-8 mb-3 flex items-end justify-between">
        <h2 className="text-xs font-extrabold tracking-widest text-bark uppercase">Übungen</h2>
        {items.length > 0 && <p className="text-sm text-bark">{workoutSummary(draft, items)}</p>}
      </div>

      <ol className="grid gap-2">
        {items.map((it, i) => (
          <ItemRow
            key={it.uid}
            item={it}
            index={i}
            isFirst={i === 0}
            isLast={i === items.length - 1}
            onMove={(dir) => move(it.uid, dir)}
            onRemove={() => setItems((list) => list.filter((x) => x.uid !== it.uid))}
            onAmount={(amount) => setItems((list) => list.map((x) => (x.uid === it.uid ? { ...x, amount } : x)))}
          />
        ))}
      </ol>
      {missing > 0 && (
        <p className="mt-2 text-sm text-bark">{missing} gelöschte {missing === 1 ? 'Übung wird' : 'Übungen werden'} beim Speichern entfernt.</p>
      )}

      <button
        onClick={() => setPicking(true)}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-forest/40 p-4 font-extrabold text-forest transition active:scale-[0.98]"
      >
        <PlusIcon size={20} /> Übungen hinzufügen
      </button>

      <div className="pointer-events-none fixed inset-x-0 bottom-28 z-20 mx-auto flex max-w-md px-5 landscape:bottom-20 landscape:max-w-3xl">
        <Button fullWidth size="lg" icon={<CheckIcon />} className="pointer-events-auto shadow-soft" disabled={!canSave} onClick={onSave}>
          {draft.name.trim() === '' ? 'Name fehlt noch' : items.length === 0 ? 'Übungen fehlen noch' : 'Speichern'}
        </Button>
      </div>

      <Sheet open={picking} onClose={() => setPicking(false)} title="Übungen hinzufügen">
        {picking && (
          <ExercisePicker
            exercises={exercises}
            onAdd={(ids) => {
              setItems((list) => [...list, ...ids.map((exerciseId) => ({ uid: makeId('i'), exerciseId }))])
              setPicking(false)
            }}
          />
        )}
      </Sheet>
    </div>
  )
}

type RowProps = {
  item: ResolvedItem
  index: number
  isFirst: boolean
  isLast: boolean
  onMove: (dir: -1 | 1) => void
  onRemove: () => void
  onAmount: (amount: number) => void
}

function ItemRow({ item, index, isFirst, isLast, onMove, onRemove, onAmount }: RowProps) {
  const reps = item.exercise.measure === 'reps'
  const step = reps ? 1 : 5
  const min = reps ? 1 : 5
  const max = reps ? 100 : 600
  const small = 'flex h-8 w-8 items-center justify-center rounded-full bg-sand text-lg font-extrabold text-bark-dark active:scale-90 disabled:opacity-30'
  const arrow = 'flex h-7 w-7 items-center justify-center rounded-full text-bark-dark active:bg-sand disabled:opacity-20'

  return (
    <li className="flex items-center gap-2 rounded-3xl bg-white p-2 pr-3 shadow-soft">
      <div className="flex flex-col">
        <button className={arrow} disabled={isFirst} onClick={() => onMove(-1)} aria-label="nach oben">
          <ArrowUpIcon size={16} />
        </button>
        <button className={arrow} disabled={isLast} onClick={() => onMove(1)} aria-label="nach unten">
          <ArrowDownIcon size={16} />
        </button>
      </div>
      <div className="relative">
        <ExerciseAvatar exercise={item.exercise} size={44} />
        <span className="absolute -top-1 -left-1 flex h-5 w-5 items-center justify-center rounded-full bg-forest text-[11px] font-black text-white">
          {index + 1}
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-extrabold text-ink">{item.exercise.name}</p>
        <div className="mt-1 flex items-center gap-1.5">
          <button className={small} onClick={() => onAmount(Math.max(min, item.amount - step))} disabled={item.amount <= min} aria-label="weniger">−</button>
          <span className="min-w-12 text-center font-extrabold text-ink tabular-nums">
            {item.amount}
            <span className="ml-0.5 text-xs font-bold text-bark">{reps ? 'Wdh.' : 's'}</span>
          </span>
          <button className={small} onClick={() => onAmount(Math.min(max, item.amount + step))} disabled={item.amount >= max} aria-label="mehr">+</button>
        </div>
      </div>
      <button onClick={onRemove} aria-label={`${item.exercise.name} entfernen`} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-bark active:bg-coral-soft active:text-coral-dark">
        <CloseIcon size={18} />
      </button>
    </li>
  )
}
