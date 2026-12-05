import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Workout } from '../data/types'
import { useExercises } from '../store/exercises'
import { useWorkoutStore } from '../store/workouts'
import { resolveItems } from '../lib/workout'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Toast from '../components/ui/Toast'
import SwipeToDelete from '../components/ui/SwipeToDelete'
import WorkoutCard from '../components/workouts/WorkoutCard'
import { PlusIcon } from '../components/icons'

export default function WorkoutsPage() {
  const navigate = useNavigate()
  const exercises = useExercises()
  const { workouts, remove, undoRemove } = useWorkoutStore()
  const [deleted, setDeleted] = useState<{ workout: Workout; index: number } | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const hideDeleted = useCallback(() => setDeleted(null), [])
  const hideNotice = useCallback(() => setNotice(null), [])

  return (
    <div>
      <PageHeader title="Trainings" subtitle="Deine Pläne – antippen zum Bearbeiten" />

      {workouts.length > 0 && <p className="mb-3 text-center text-xs text-bark">Tipp: Zum Löschen ein Training nach links wischen.</p>}

      <div className="grid gap-3 landscape:grid-cols-2">
        {workouts.map((w, index) => (
          <SwipeToDelete
            key={w.id}
            onDelete={() => {
              remove(w.id)
              setDeleted({ workout: w, index })
            }}
          >
            <WorkoutCard
              workout={w}
              items={resolveItems(w.items, exercises)}
              onOpen={() => navigate(`/trainings/${w.id}`)}
              onStart={() => setNotice('Der Trainingsmodus kommt im nächsten Schritt 🦥')}
            />
          </SwipeToDelete>
        ))}
      </div>

      {workouts.length === 0 && (
        <div className="rounded-3xl border-2 border-dashed border-bark/30 p-8 text-center text-bark">
          <p>Noch kein Training da.</p>
          <p className="mt-1 text-sm">Stell dir aus deinen Übungen dein erstes zusammen!</p>
        </div>
      )}

      <div className="pointer-events-none fixed inset-x-0 bottom-28 z-20 mx-auto flex max-w-md justify-end px-5 landscape:bottom-20 landscape:max-w-3xl">
        <Button variant="accent" icon={<PlusIcon />} className="pointer-events-auto shadow-soft" onClick={() => navigate('/trainings/neu')}>
          Neues Training
        </Button>
      </div>

      {deleted && (
        <Toast
          message={`„${deleted.workout.name}“ gelöscht`}
          actionLabel="Rückgängig"
          onAction={() => {
            undoRemove(deleted.workout, deleted.index)
            setDeleted(null)
          }}
          onClose={hideDeleted}
        />
      )}
      {notice && !deleted && <Toast message={notice} onClose={hideNotice} duration={3000} />}
    </div>
  )
}
