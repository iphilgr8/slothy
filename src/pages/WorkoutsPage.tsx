import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence } from 'motion/react'
import type { Workout } from '../data/types'
import { useExercises } from '../store/exercises'
import { useWorkoutStore } from '../store/workouts'
import { resolveItems } from '../lib/workout'
import { unlockAudio } from '../lib/sound'
import PageHeader from '../components/ui/PageHeader'
import Toast from '../components/ui/Toast'
import SwipeToDelete from '../components/ui/SwipeToDelete'
import AnimatedList from '../components/ui/AnimatedList'
import Fab from '../components/ui/Fab'
import WorkoutCard from '../components/workouts/WorkoutCard'

export default function WorkoutsPage() {
  const navigate = useNavigate()
  const exercises = useExercises()
  const { workouts, remove, undoRemove } = useWorkoutStore()
  const [deleted, setDeleted] = useState<{ workout: Workout; index: number } | null>(null)
  const hideDeleted = useCallback(() => setDeleted(null), [])

  return (
    <div>
      <PageHeader title="Trainings" subtitle="Antippen zum Bearbeiten, ▶ zum Starten" />

      {workouts.length > 0 && <p className="mb-3 text-center text-xs text-bark">Tipp: Zum Löschen ein Training nach links wischen.</p>}

      <AnimatedList
        className="grid gap-3 landscape:grid-cols-2"
        items={workouts}
        getKey={(w) => w.id}
        render={(w, index) => (
          <SwipeToDelete
            onDelete={() => {
              remove(w.id)
              setDeleted({ workout: w, index })
            }}
          >
            <WorkoutCard
              workout={w}
              items={resolveItems(w.items, exercises)}
              onOpen={() => navigate(`/trainings/${w.id}`)}
              onStart={() => {
                unlockAudio()
                navigate(`/training/${w.id}`)
              }}
            />
          </SwipeToDelete>
        )}
      />

      {workouts.length === 0 && (
        <div className="rounded-3xl border-2 border-dashed border-bark/30 p-8 text-center text-bark">
          <p>Noch kein Training da.</p>
          <p className="mt-1 text-sm">Stell dir aus deinen Übungen dein erstes zusammen!</p>
        </div>
      )}

      <Fab label="Neues Training" onClick={() => navigate('/trainings/neu')} />

      <AnimatePresence>
        {deleted && (
          <Toast
            key={deleted.workout.id}
            message={`„${deleted.workout.name}“ gelöscht`}
            actionLabel="Rückgängig"
            onAction={() => {
              undoRemove(deleted.workout, deleted.index)
              setDeleted(null)
            }}
            onClose={hideDeleted}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
