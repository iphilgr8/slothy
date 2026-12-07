import { useCallback, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useAnimationControls } from 'motion/react'
import { useHistoryStore } from '../store/history'
import { useWorkoutStore } from '../store/workouts'
import { useExercises } from '../store/exercises'
import { useGoalStore } from '../store/goal'
import { goalComment } from '../lib/goal'
import { greeting, overview, slothyComment } from '../lib/stats'
import { resolveItems, workoutSummary } from '../lib/workout'
import { unlockAudio } from '../lib/sound'
import { haptic, spring } from '../lib/motion'
import Slothy from '../components/Slothy'
import LevelCard from '../components/LevelCard'
import IconButton from '../components/ui/IconButton'
import { FlameIcon, PlayIcon } from '../components/icons'
import GoalCard, { GoalPrompt } from '../components/goal/GoalCard'
import GoalSheet from '../components/goal/GoalSheet'
import Toast from '../components/ui/Toast'

/** Sprüche, wenn man Slothy antippt */
const POKES = [
  'Hey, das kitzelt!',
  'Schultern runter, Kopf hoch – so wie ich. Naja, fast.',
  'Ich bin nicht faul, ich spare Energie fürs Training.',
  'Noch eine Runde? Ich zähl mit!',
  'Tipp: Handy auf Augenhöhe, dann bleibt der Nacken entspannt.',
  'Langsam ist auch eine Geschwindigkeit.',
]

export default function HomePage() {
  const navigate = useNavigate()
  const sessions = useHistoryStore((s) => s.sessions)
  const workouts = useWorkoutStore((s) => s.workouts)
  const exercises = useExercises()
  const o = useMemo(() => overview(sessions), [sessions])
  const [poke, setPoke] = useState<number | null>(null)
  const controls = useAnimationControls()

  const goal = useGoalStore((s) => s.goal)
  const goalWorkout = goal ? workouts.find((w) => w.id === goal.workoutId) : undefined
  const goalItems = goalWorkout ? resolveItems(goalWorkout.items, exercises) : []
  const [goalOpen, setGoalOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const hideToast = useCallback(() => setToast(null), [])

  const comment =
    poke !== null ? POKES[poke % POKES.length] : ((goal && goalWorkout && goalComment(goal, goalWorkout, sessions)) ?? slothyComment(o))

  // Vorschlag: zuletzt gemachtes Training, sonst das erste
  const lastId = sessions.at(-1)?.workoutId
  const suggestion = workouts.find((w) => w.id === lastId) ?? workouts[0]
  const suggestionItems = suggestion ? resolveItems(suggestion.items, exercises) : []

  const onPoke = () => {
    haptic(12)
    setPoke((p) => (p === null ? Math.floor(Math.random() * POKES.length) : p + 1))
    void controls.start({ y: [0, -26, 0, -8, 0], rotate: [0, -6, 4, -2, 0], transition: { duration: 0.7, ease: 'easeOut' } })
  }

  const start = (id: string) => {
    unlockAudio()
    navigate(`/training/${id}`)
  }

  return (
    <div>
      <header className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-3xl font-black tracking-tight text-ink">{greeting()}</h1>
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ ...spring.bouncy, delay: 0.2 }}
          className={`flex items-center gap-1 rounded-full px-3 py-1.5 font-extrabold shadow-soft ${o.streak > 0 ? 'bg-coral text-white' : 'bg-white text-bark'}`}
          title="Tage in Folge mit Training"
        >
          <FlameIcon size={18} />
          <span className="tabular-nums">{o.streak}</span>
          <span className="text-sm">{o.streak === 1 ? 'Tag' : 'Tage'}</span>
        </motion.div>
      </header>

      {/* Slothy mit Sprechblase */}
      <section className="relative mb-4 flex flex-col items-center rounded-[2rem] bg-sand/70 px-5 pt-5 pb-3">
        <AnimatePresence mode="wait">
          <motion.div
            key={comment}
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.95, transition: { duration: 0.12 } }}
            transition={spring.bouncy}
            className="relative max-w-xs rounded-3xl bg-white px-5 py-3 text-center font-bold text-ink shadow-soft"
          >
            {comment}
            <span className="absolute -bottom-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 bg-white" />
          </motion.div>
        </AnimatePresence>
        <motion.button
          onClick={onPoke}
          animate={controls}
          whileTap={{ scale: 0.95 }}
          aria-label="Slothy antippen"
          className="mt-2"
        >
          <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...spring.bouncy, delay: 0.1 }}>
            <Slothy level={o.level} size={210} />
          </motion.div>
        </motion.button>
      </section>

      <LevelCard level={o.level} inLevel={o.inLevel} points={o.points} />

      {goal && goalWorkout ? (
        <GoalCard
          goal={goal}
          workout={goalWorkout}
          items={goalItems}
          sessions={sessions}
          onStart={() => start(goalWorkout.id)}
          onEdit={() => setGoalOpen(true)}
        />
      ) : (
        <GoalPrompt onSet={() => setGoalOpen(true)} />
      )}

      {!goalWorkout && suggestion && suggestionItems.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...spring.soft, delay: 0.25 }}
          className="mt-4 flex items-center gap-4 rounded-3xl bg-forest p-5 text-white shadow-soft"
        >
          <div className="min-w-0 flex-1">
            <p className="text-xs font-extrabold tracking-widest text-white/70 uppercase">
              {o.since === 0 ? 'Noch eine Runde?' : lastId ? 'Weitermachen mit' : 'Los geht’s mit'}
            </p>
            <p className="truncate text-xl font-black">{suggestion.name}</p>
            <p className="text-sm text-white/80">{workoutSummary(suggestion, suggestionItems)}</p>
          </div>
          <IconButton
            label={`${suggestion.name} starten`}
            tone="coral"
            size="lg"
            icon={<PlayIcon size={28} />}
            onClick={() => start(suggestion.id)}
          />
        </motion.section>
      )}
      <button onClick={() => navigate('/trainings')} className="mt-3 block w-full text-center text-sm font-bold text-forest underline-offset-4 hover:underline">
        Alle Trainings ansehen
      </button>

      <GoalSheet open={goalOpen} onClose={() => setGoalOpen(false)} onSaved={setToast} />
      <AnimatePresence>{toast && <Toast key={toast} message={toast} onClose={hideToast} duration={3000} />}</AnimatePresence>
    </div>
  )
}
