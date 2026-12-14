import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import {
  DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent,
} from '@dnd-kit/core'
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { CSS } from '@dnd-kit/utilities'
import type { Workout, WorkoutItem } from '../data/types'
import { useExercises } from '../store/exercises'
import { useWorkoutStore } from '../store/workouts'
import { resolveItems, workoutSummary, type ResolvedItem } from '../lib/workout'
import { makeId } from '../lib/format'
import { haptic, spring } from '../lib/motion'
import TextField from '../components/ui/TextField'
import Stepper from '../components/ui/Stepper'
import Button from '../components/ui/Button'
import IconButton from '../components/ui/IconButton'
import Sheet from '../components/ui/Sheet'
import ExerciseAvatar from '../components/exercises/ExerciseAvatar'
import ExercisePicker from '../components/workouts/ExercisePicker'
import { BackIcon, CheckIcon, CloseIcon, GripIcon, InfoIcon, PlusIcon, SidesIcon } from '../components/icons'
import VideoClip from '../components/exercises/VideoClip'

const emptyWorkout = (): Workout => ({ id: makeId('w'), name: '', items: [], rest: 15, rounds: 1 })

export default function WorkoutEditPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const exercises = useExercises()
  const { workouts, save } = useWorkoutStore()
  const existing = workouts.find((w) => w.id === id)
  const [draft, setDraft] = useState<Workout>(() => existing ?? emptyWorkout())
  const [picking, setPicking] = useState(false)
  const [dragging, setDragging] = useState(false)

  const items = useMemo(() => resolveItems(draft.items, exercises), [draft.items, exercises])
  const missing = draft.items.length - items.length
  const set = (patch: Partial<Workout>) => setDraft((d) => ({ ...d, ...patch }))
  const setItems = (fn: (list: WorkoutItem[]) => WorkoutItem[]) => setDraft((d) => ({ ...d, items: fn(d.items) }))

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    setDragging(false)
    if (!over || active.id === over.id) return
    haptic(12)
    setItems((list) => {
      const from = list.findIndex((x) => x.uid === active.id)
      const to = list.findIndex((x) => x.uid === over.id)
      return from < 0 || to < 0 ? list : arrayMove(list, from, to)
    })
  }

  const canSave = draft.name.trim() !== '' && items.length > 0
  const onSave = () => {
    haptic(15)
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
        {items.length > 0 && (
          <motion.p key={workoutSummary(draft, items)} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="text-sm text-bark">
            {workoutSummary(draft, items)}
          </motion.p>
        )}
      </div>
      {items.length > 1 && (
        <p className="mb-3 text-xs text-bark">Am Griff <GripIcon size={14} className="inline align-[-2px]" /> festhalten und ziehen, um die Reihenfolge zu ändern.</p>
      )}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[restrictToVerticalAxis]}
        onDragStart={() => {
          haptic(10)
          setDragging(true)
        }}
        onDragCancel={() => setDragging(false)}
        onDragEnd={onDragEnd}
      >
        <SortableContext items={items.map((it) => it.uid)} strategy={verticalListSortingStrategy}>
          <ol className="grid gap-2">
            <AnimatePresence initial={false}>
              {items.map((it, i) => (
                <ItemRow
                  key={it.uid}
                  item={it}
                  index={i}
                  listDragging={dragging}
                  onRemove={() => {
                    haptic()
                    setItems((list) => list.filter((x) => x.uid !== it.uid))
                  }}
                  onAmount={(amount) => setItems((list) => list.map((x) => (x.uid === it.uid ? { ...x, amount } : x)))}
                />
              ))}
            </AnimatePresence>
          </ol>
        </SortableContext>
      </DndContext>

      {missing > 0 && (
        <p className="mt-2 text-sm text-bark">{missing} gelöschte {missing === 1 ? 'Übung wird' : 'Übungen werden'} beim Speichern entfernt.</p>
      )}

      <button
        onClick={() => setPicking(true)}
        className="press-soft mt-3 flex w-full items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-forest/40 p-4 font-extrabold text-forest"
      >
        <PlusIcon size={20} /> Übungen hinzufügen
      </button>

      <div className="pointer-events-none fixed inset-x-0 bottom-28 z-20 mx-auto flex max-w-md px-5 landscape:bottom-20 landscape:max-w-3xl">
        <Button fullWidth size="lg" icon={<CheckIcon />} className="pointer-events-auto shadow-soft" disabled={!canSave} onClick={onSave}>
          {draft.name.trim() === '' ? 'Name fehlt noch' : items.length === 0 ? 'Übungen fehlen noch' : 'Speichern'}
        </Button>
      </div>

      <Sheet open={picking} onClose={() => setPicking(false)} title="Übungen hinzufügen">
        <ExercisePicker
          key={String(picking)}
          exercises={exercises}
          onAdd={(ids) => {
            setItems((list) => [...list, ...ids.map((exerciseId) => ({ uid: makeId('i'), exerciseId }))])
            setPicking(false)
          }}
        />
      </Sheet>
    </div>
  )
}

type RowProps = {
  item: ResolvedItem
  index: number
  listDragging: boolean
  onRemove: () => void
  onAmount: (amount: number) => void
}

function ItemRow({ item, index, listDragging, onRemove, onAmount }: RowProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: item.uid })
  const [open, setOpen] = useState(false)
  const hasInfo = !!(item.exercise.instructions || item.exercise.video)
  const reps = item.exercise.measure === 'reps'
  const step = reps ? 1 : 5
  const min = reps ? 1 : 5
  const max = reps ? 100 : 600
  const small = 'press flex h-8 w-8 items-center justify-center rounded-full bg-sand text-lg font-extrabold text-bark-dark disabled:opacity-30'

  return (
    <motion.li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition, zIndex: isDragging ? 20 : undefined, position: 'relative' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, height: 0, marginTop: -8, transition: { duration: 0.2 } }}
    >
      {/* innere Karte hebt sich beim Ziehen an – wie am iPhone */}
      <motion.div
        initial={{ scale: 0.9 }}
        animate={{
          scale: isDragging ? 1.04 : 1,
          rotate: isDragging ? -1.2 : 0,
          boxShadow: isDragging ? '0 18px 40px -10px rgb(91 65 48 / 0.35)' : '0 6px 20px -6px rgb(91 65 48 / 0.18)',
          opacity: listDragging && !isDragging ? 0.85 : 1,
        }}
        transition={spring.bouncy}
        className="rounded-3xl bg-card p-2 pr-3"
      >
       <div className="flex items-center gap-2">
        <button
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          aria-label={`${item.exercise.name} verschieben`}
          className={`flex h-11 w-9 shrink-0 touch-none items-center justify-center rounded-2xl text-bark ${
            isDragging ? 'cursor-grabbing bg-forest-soft text-forest' : 'cursor-grab active:bg-sand'
          }`}
        >
          <GripIcon size={20} />
        </button>
        <div className="relative">
          <ExerciseAvatar exercise={item.exercise} size={44} />
          <motion.span
            key={index}
            initial={{ scale: 0.4 }}
            animate={{ scale: 1 }}
            transition={spring.bouncy}
            className="absolute -top-1 -left-1 flex h-5 w-5 items-center justify-center rounded-full bg-forest text-[11px] font-black text-white"
          >
            {index + 1}
          </motion.span>
        </div>
        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => hasInfo && setOpen(!open)}
            aria-expanded={open}
            className="flex w-full items-start gap-1 text-left"
          >
            <span className="leading-snug font-extrabold break-words text-ink">{item.exercise.name}</span>
            {hasInfo && <InfoIcon size={18} className={`mt-0.5 shrink-0 ${open ? 'text-forest' : 'text-bark/60'}`} />}
          </button>
          <div className="mt-1 flex items-center gap-1.5">
            <button className={small} onClick={() => onAmount(Math.max(min, item.amount - step))} disabled={item.amount <= min} aria-label="weniger">−</button>
            <span className="min-w-12 text-center font-extrabold text-ink tabular-nums">
              <motion.span key={item.amount} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={spring.bouncy} className="inline-block">
                {item.amount}
              </motion.span>
              <span className="ml-0.5 text-xs font-bold text-bark">{reps ? 'Wdh.' : 's'}</span>
            </span>
            <button className={small} onClick={() => onAmount(Math.min(max, item.amount + step))} disabled={item.amount >= max} aria-label="mehr">+</button>
            {item.exercise.sides && (
              <span className="ml-1 flex items-center gap-0.5 text-xs font-bold text-bark" title="wird links und rechts gemacht">
                <SidesIcon size={16} /> je Seite
              </span>
            )}
          </div>
        </div>
        <button
          onClick={onRemove}
          aria-label={`${item.exercise.name} entfernen`}
          className="press flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-bark active:bg-coral-soft active:text-coral-dark"
        >
          <CloseIcon size={18} />
        </button>
       </div>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="px-2 pt-2 pb-1">
                {item.exercise.instructions && <p className="text-sm leading-relaxed text-bark-dark">{item.exercise.instructions}</p>}
                {item.exercise.video && <VideoClip video={item.exercise.video} className="mt-3" />}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.li>
  )
}
