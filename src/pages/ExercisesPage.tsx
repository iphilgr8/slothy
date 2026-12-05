import { useMemo, useState } from 'react'
import { CATEGORIES, CATEGORY_ORDER, type Category, type Exercise } from '../data/types'
import { useExercises, useExerciseStore } from '../store/exercises'
import PageHeader from '../components/ui/PageHeader'
import IconButton from '../components/ui/IconButton'
import Chip from '../components/ui/Chip'
import Sheet from '../components/ui/Sheet'
import ExerciseCard from '../components/exercises/ExerciseCard'
import ExerciseDetail from '../components/exercises/ExerciseDetail'
import ExerciseForm from '../components/exercises/ExerciseForm'
import { PlusIcon, SearchIcon } from '../components/icons'

type View = { mode: 'detail'; exercise: Exercise } | { mode: 'edit'; exercise?: Exercise } | null

export default function ExercisesPage() {
  const exercises = useExercises()
  const { save, remove, restoreDefaults, hidden, overrides } = useExerciseStore()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Category | null>(null)
  const [view, setView] = useState<View>(null)

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return exercises.filter(
      (e) => (!filter || e.category === filter) && (!q || e.name.toLowerCase().includes(q) || e.instructions.toLowerCase().includes(q)),
    )
  }, [exercises, query, filter])

  const close = () => setView(null)
  const changedDefaults = hidden.length > 0 || Object.keys(overrides).length > 0

  return (
    <div>
      <PageHeader
        title="Übungen"
        subtitle={`${exercises.length} Übungen für deine Haltung`}
        action={<IconButton label="Neue Übung" tone="coral" icon={<PlusIcon />} onClick={() => setView({ mode: 'edit' })} />}
      />

      <div className="relative mb-4">
        <SearchIcon className="pointer-events-none absolute top-3 left-4 text-bark" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Übung suchen …"
          className="h-12 w-full rounded-full bg-white pr-4 pl-12 ring-2 ring-sand outline-none focus:ring-forest"
        />
      </div>

      <div className="-mx-5 mb-5 flex gap-2 overflow-x-auto px-5 pb-1">
        <Chip selected={filter === null} onClick={() => setFilter(null)}>Alle</Chip>
        {CATEGORY_ORDER.map((c) => (
          <Chip key={c} tone={CATEGORIES[c].tone} selected={filter === c} onClick={() => setFilter(filter === c ? null : c)} className="shrink-0">
            {CATEGORIES[c].label}
          </Chip>
        ))}
      </div>

      <div className="space-y-3">
        {visible.map((e) => (
          <ExerciseCard key={e.id} exercise={e} onClick={() => setView({ mode: 'detail', exercise: e })} />
        ))}
        {visible.length === 0 && (
          <p className="rounded-3xl border-2 border-dashed border-bark/30 p-8 text-center text-bark">
            Keine Übung gefunden. Leg doch eine eigene an!
          </p>
        )}
      </div>

      {changedDefaults && (
        <button onClick={restoreDefaults} className="mt-8 block w-full text-center text-sm font-bold text-bark underline underline-offset-4">
          Mitgelieferte Übungen wiederherstellen
        </button>
      )}

      <Sheet open={view?.mode === 'detail'} onClose={close}>
        {view?.mode === 'detail' && (
          <ExerciseDetail
            exercise={view.exercise}
            onEdit={() => setView({ mode: 'edit', exercise: view.exercise })}
            onDelete={() => {
              remove(view.exercise.id)
              close()
            }}
          />
        )}
      </Sheet>

      <Sheet open={view?.mode === 'edit'} onClose={close} title={view?.mode === 'edit' && view.exercise ? 'Übung bearbeiten' : 'Neue Übung'}>
        {view?.mode === 'edit' && (
          <ExerciseForm
            key={view.exercise?.id ?? 'new'}
            initial={view.exercise}
            onCancel={close}
            onSave={(ex) => {
              save(ex)
              setView({ mode: 'detail', exercise: ex })
            }}
          />
        )}
      </Sheet>
    </div>
  )
}
