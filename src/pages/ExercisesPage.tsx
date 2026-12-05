import { useCallback, useMemo, useState } from 'react'
import { CATEGORIES, CATEGORY_ORDER, type Category, type Exercise } from '../data/types'
import { useExercises, useExerciseStore } from '../store/exercises'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Chip from '../components/ui/Chip'
import Sheet from '../components/ui/Sheet'
import Toast from '../components/ui/Toast'
import SwipeToDelete from '../components/ui/SwipeToDelete'
import ExerciseCard from '../components/exercises/ExerciseCard'
import ExerciseDetail from '../components/exercises/ExerciseDetail'
import ExerciseForm from '../components/exercises/ExerciseForm'
import { PlusIcon, SearchIcon } from '../components/icons'

type View = { mode: 'detail'; exercise: Exercise } | { mode: 'edit'; exercise?: Partial<Exercise> } | null

export default function ExercisesPage() {
  const exercises = useExercises()
  const { save, remove, undoRemove, restoreDefaults, hidden, overrides } = useExerciseStore()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Category | null>(null)
  const [view, setView] = useState<View>(null)
  const [deleted, setDeleted] = useState<Exercise | null>(null)

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return exercises.filter(
      (e) => (!filter || e.category === filter) && (!q || e.name.toLowerCase().includes(q) || e.instructions.toLowerCase().includes(q)),
    )
  }, [exercises, query, filter])

  const close = () => setView(null)
  const hideToast = useCallback(() => setDeleted(null), [])
  const del = (e: Exercise) => {
    remove(e.id)
    setDeleted(e)
  }
  const addNew = (name = '') => setView({ mode: 'edit', exercise: { name, category: filter ?? undefined } })
  const changedDefaults = hidden.length > 0 || Object.keys(overrides).length > 0

  return (
    <div>
      <PageHeader title="Übungen" subtitle={`${exercises.length} Übungen für deine Haltung`} />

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

      <p className="mb-3 text-center text-xs text-bark">Tipp: Zum Löschen eine Übung nach links wischen.</p>

      <div className="grid gap-3 landscape:grid-cols-2">
        {visible.map((e) => (
          <SwipeToDelete key={e.id} onDelete={() => del(e)}>
            <ExerciseCard exercise={e} onClick={() => setView({ mode: 'detail', exercise: e })} />
          </SwipeToDelete>
        ))}
      </div>
      {visible.length === 0 && (
        <div className="rounded-3xl border-2 border-dashed border-bark/30 p-6 text-center text-bark">
          <p>Keine Übung gefunden.</p>
          {query.trim() && (
            <Button className="mt-4" variant="accent" icon={<PlusIcon size={20} />} onClick={() => addNew(query.trim())}>
              „{query.trim()}“ anlegen
            </Button>
          )}
        </div>
      )}

      {changedDefaults && (
        <button onClick={restoreDefaults} className="mt-8 block w-full text-center text-sm font-bold text-bark underline underline-offset-4">
          Mitgelieferte Übungen wiederherstellen
        </button>
      )}

      {/* schwebender Button zum Hinzufügen */}
      <div className="pointer-events-none fixed inset-x-0 bottom-28 z-20 mx-auto flex max-w-md justify-end px-5 landscape:bottom-20 landscape:max-w-3xl">
        <Button variant="accent" icon={<PlusIcon />} className="pointer-events-auto shadow-soft" onClick={() => addNew()}>
          Neue Übung
        </Button>
      </div>

      <Sheet open={view?.mode === 'detail'} onClose={close}>
        {view?.mode === 'detail' && (
          <ExerciseDetail
            exercise={view.exercise}
            onEdit={() => setView({ mode: 'edit', exercise: view.exercise })}
            onDelete={() => {
              del(view.exercise)
              close()
            }}
          />
        )}
      </Sheet>

      <Sheet open={view?.mode === 'edit'} onClose={close} title={view?.mode === 'edit' && view.exercise?.id ? 'Übung bearbeiten' : 'Neue Übung'}>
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

      {deleted && (
        <Toast
          message={`„${deleted.name}“ gelöscht`}
          actionLabel="Rückgängig"
          onAction={() => {
            undoRemove(deleted)
            setDeleted(null)
          }}
          onClose={hideToast}
        />
      )}
    </div>
  )
}
