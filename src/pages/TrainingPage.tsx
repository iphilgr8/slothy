import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { useExercises } from '../store/exercises'
import { useWorkoutStore } from '../store/workouts'
import { useHistoryStore } from '../store/history'
import { resolveItems } from '../lib/workout'
import { buildSteps, stepSeconds, type Step } from '../lib/session'
import { sounds, unlockAudio } from '../lib/sound'
import { LEVEL_RULES, fitnessPoints, levelFor } from '../lib/level'
import { haptic, spring } from '../lib/motion'
import { formatDuration } from '../lib/format'
import { useWakeLock } from '../hooks/useWakeLock'
import ExerciseAvatar from '../components/exercises/ExerciseAvatar'
import Ring from '../components/training/Ring'
import Confetti from '../components/training/Confetti'
import Slothy, { SLOTHY_LEVELS } from '../components/Slothy'
import Button from '../components/ui/Button'
import IconButton from '../components/ui/IconButton'
import Sheet from '../components/ui/Sheet'
import { CheckIcon, CloseIcon, PauseIcon, PlayIcon, SkipIcon } from '../components/icons'

const RING_COLOR: Record<Step['kind'], string> = { ready: '#F2B544', work: '#2F6B4F', rest: '#6E8FB8' }

export default function TrainingPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const exercises = useExercises()
  const workout = useWorkoutStore((s) => s.workouts.find((w) => w.id === id))
  const sessions = useHistoryStore((s) => s.sessions)
  const addSession = useHistoryStore((s) => s.add)

  const steps = useMemo(
    () => (workout ? buildSteps(resolveItems(workout.items, exercises), workout.rest, workout.rounds) : []),
    // Ablauf beim Start festlegen, nicht bei späteren Änderungen
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [workout?.id],
  )
  const workCount = steps.filter((s) => s.kind === 'work').length

  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [leftMs, setLeftMs] = useState(() => (steps[0] ? (stepSeconds(steps[0]) ?? 0) * 1000 : 0))
  const [finished, setFinished] = useState<null | { seconds: number; levelBefore: number; levelAfter: number; points: number }>(null)
  const [confirmQuit, setConfirmQuit] = useState(false)

  const endAt = useRef<number | null>(null)
  const lastTick = useRef(0)
  const startedAt = useRef(Date.now())
  const pausedMs = useRef(0)
  const pausedSince = useRef<number | null>(null)

  useWakeLock(!finished)

  const step = steps[index]
  const total = step ? stepSeconds(step) : null

  const finish = useCallback(() => {
    const now = Date.now()
    const seconds = Math.round((now - startedAt.current - pausedMs.current) / 1000)
    const levelBefore = levelFor(fitnessPoints(sessions))
    const s = addSession({ workoutId: workout!.id, name: workout!.name, seconds, exercises: workCount })
    const points = fitnessPoints([...sessions, s])
    const levelAfter = levelFor(points)
    sounds.done()
    setFinished({ seconds, levelBefore, levelAfter, points })
  }, [sessions, addSession, workout, workCount])

  const goTo = useCallback(
    (n: number) => {
      if (n >= steps.length) return finish()
      const next = steps[Math.max(0, n)]
      const secs = stepSeconds(next)
      endAt.current = secs === null ? null : Date.now() + secs * 1000
      lastTick.current = 0
      setLeftMs((secs ?? 0) * 1000)
      setIndex(Math.max(0, n))
      if (pausedSince.current !== null) {
        pausedMs.current += Date.now() - pausedSince.current
        pausedSince.current = null
      }
      setPaused(false)
      if (next.kind === 'work') sounds.go()
      else if (next.kind === 'rest') sounds.rest()
    },
    [steps, finish],
  )

  // erster Schritt startet sofort
  useEffect(() => {
    unlockAudio()
    if (steps[0]) endAt.current = Date.now() + (stepSeconds(steps[0]) ?? 0) * 1000
  }, [steps])

  // Uhr: läuft über die echte Zeit, damit nichts driftet (auch wenn das Handy kurz drosselt)
  useEffect(() => {
    if (paused || finished || endAt.current === null) return
    let raf = 0
    const loop = () => {
      const rem = endAt.current! - Date.now()
      setLeftMs(Math.max(0, rem))
      const sec = Math.ceil(rem / 1000)
      if (sec <= 3 && sec > 0 && sec !== lastTick.current) {
        lastTick.current = sec
        sounds.tick()
      }
      if (rem <= 0) return goTo(index + 1)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [index, paused, finished, goTo])

  const togglePause = () => {
    unlockAudio()
    haptic()
    if (paused) {
      if (total !== null) endAt.current = Date.now() + leftMs
      if (pausedSince.current !== null) pausedMs.current += Date.now() - pausedSince.current
      pausedSince.current = null
      setPaused(false)
    } else {
      pausedSince.current = Date.now()
      setPaused(true)
    }
  }

  if (!workout || steps.length === 0) {
    return (
      <div className="flex min-h-[70dvh] flex-col items-center justify-center text-center text-bark">
        <p className="mb-4">Dieses Training gibt es nicht oder es hat keine Übungen.</p>
        <Button variant="secondary" onClick={() => navigate('/trainings')}>Zurück zu den Trainings</Button>
      </div>
    )
  }

  if (finished) return <Finished workoutName={workout.name} count={workCount} {...finished} onDone={() => navigate('/')} />

  const seconds = Math.ceil(leftMs / 1000)
  const progress = total ? 1 - leftMs / (total * 1000) : 0
  const doneWork = steps.slice(0, index).filter((s) => s.kind === 'work').length
  const nextWork = steps.slice(index + 1).find((s) => s.kind === 'work') as Extract<Step, { kind: 'work' }> | undefined
  const shown = step.kind === 'work' ? step.item : step.next
  const isReps = step.kind === 'work' && total === null
  const round = step.kind === 'work' || step.kind === 'rest' ? step.round : 1

  return (
    <div className="flex min-h-[calc(100dvh-3rem)] flex-col">
      {/* Kopfzeile */}
      <div className="flex items-center gap-3">
        <IconButton label="Training beenden" icon={<CloseIcon />} onClick={() => setConfirmQuit(true)} />
        <div className="flex-1">
          <p className="truncate text-sm font-extrabold text-ink">{workout.name}</p>
          <div className="mt-1 flex gap-1">
            {Array.from({ length: workCount }, (_, i) => (
              <motion.span
                key={i}
                className="h-1.5 flex-1 rounded-full"
                animate={{ backgroundColor: i < doneWork ? '#2F6B4F' : i === doneWork && step.kind === 'work' ? '#F06A4A' : '#F4E6D0' }}
              />
            ))}
          </div>
        </div>
        {workout.rounds > 1 && (
          <span className="rounded-full bg-white px-3 py-1 text-sm font-extrabold text-bark-dark shadow-soft tabular-nums">
            Runde {round}/{workout.rounds}
          </span>
        )}
      </div>

      {/* Hauptbereich */}
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          className="flex flex-1 flex-col items-center justify-center py-6 text-center"
          initial={{ opacity: 0, x: 60, scale: 0.96 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: -60, scale: 0.96, transition: { duration: 0.18 } }}
          transition={spring.soft}
        >
          <p className={`mb-3 text-sm font-extrabold tracking-widest uppercase ${step.kind === 'rest' ? 'text-sky' : step.kind === 'ready' ? 'text-sunny' : 'text-coral'}`}>
            {step.kind === 'ready' ? 'Mach dich bereit' : step.kind === 'rest' ? 'Pause – gleich kommt' : isReps ? `${step.item.amount} Wiederholungen` : 'Los geht’s'}
          </p>
          <h1 className="mb-6 px-4 text-3xl leading-tight font-black text-ink">{shown.exercise.name}</h1>

          {isReps ? (
            <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} transition={spring.bouncy} className="flex flex-col items-center">
              <ExerciseAvatar exercise={shown.exercise} size={200} className="shadow-soft" />
              <p className="mt-6 text-7xl font-black text-forest tabular-nums">{step.item.amount}<span className="ml-2 text-2xl text-bark">Wdh.</span></p>
            </motion.div>
          ) : (
            <Ring progress={progress} color={RING_COLOR[step.kind]} size={Math.min(300, window.innerWidth - 60)}>
              <ExerciseAvatar exercise={shown.exercise} size={step.kind === 'work' ? 110 : 90} className={step.kind === 'work' ? '' : 'opacity-70'} />
              <motion.p
                key={seconds}
                initial={{ scale: seconds <= 3 ? 1.35 : 1.08, opacity: 0.6 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={spring.bouncy}
                className={`mt-2 text-6xl font-black tabular-nums ${seconds <= 3 ? 'text-coral' : 'text-ink'}`}
              >
                {seconds}
              </motion.p>
            </Ring>
          )}

          {step.kind === 'work' && shown.exercise.instructions && (
            <InstructionText text={shown.exercise.instructions} />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Vorschau */}
      {step.kind === 'work' && (
        <div className="mb-4 flex items-center gap-3 rounded-3xl bg-white/70 p-3 pr-4">
          {nextWork ? (
            <>
              <ExerciseAvatar exercise={nextWork.item.exercise} size={40} />
              <p className="min-w-0 flex-1 truncate text-sm text-bark">
                Danach: <span className="font-extrabold text-ink">{nextWork.item.exercise.name}</span>
              </p>
            </>
          ) : (
            <p className="flex-1 text-center text-sm font-extrabold text-forest">Letzte Übung – gib alles! 💪</p>
          )}
        </div>
      )}

      {/* Steuerung */}
      <div className="flex items-center justify-center gap-6 pb-2">
        {isReps ? (
          <Button size="lg" icon={<CheckIcon />} className="min-w-56" onClick={() => { haptic(15); goTo(index + 1) }}>
            Fertig
          </Button>
        ) : (
          <>
            <span className="w-14" />
            <IconButton
              label={paused ? 'Weiter' : 'Pause'}
              tone={paused ? 'coral' : 'forest'}
              size="lg"
              className="h-20! w-20!"
              icon={paused ? <PlayIcon size={34} /> : <PauseIcon size={34} />}
              onClick={togglePause}
            />
            <IconButton label="Überspringen" icon={<SkipIcon />} className="h-14! w-14!" onClick={() => { haptic(); goTo(index + 1) }} />
          </>
        )}
      </div>
      {isReps && (
        <button onClick={() => goTo(index + 1)} className="mx-auto mt-1 text-sm font-bold text-bark underline underline-offset-4">
          Überspringen
        </button>
      )}

      <AnimatePresence>
        {paused && (
          <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-2 text-center text-sm font-bold text-coral">
            Pausiert – tippe auf ▶, um weiterzumachen
          </motion.p>
        )}
      </AnimatePresence>

      <Sheet open={confirmQuit} onClose={() => setConfirmQuit(false)} title="Training beenden?">
        <p className="mb-5 text-bark">Dein Fortschritt in diesem Training wird nicht gespeichert.</p>
        <div className="flex gap-3">
          <Button variant="secondary" fullWidth onClick={() => setConfirmQuit(false)}>Weitermachen</Button>
          <Button variant="danger" fullWidth onClick={() => navigate('/trainings')}>Beenden</Button>
        </div>
      </Sheet>
    </div>
  )
}

type FinishedProps = { workoutName: string; count: number; seconds: number; levelBefore: number; levelAfter: number; points: number; onDone: () => void }

function Finished({ workoutName, count, seconds, levelBefore, levelAfter, points, onDone }: FinishedProps) {
  const levelUp = levelAfter > levelBefore
  const inLevel = levelAfter >= 5 ? 20 : points - (levelAfter - 1) * 20
  return (
    <div className="flex min-h-[calc(100dvh-3rem)] flex-col items-center justify-center text-center">
      <Confetti count={levelUp ? 80 : 45} />
      <motion.div initial={{ scale: 0.3, rotate: -12, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ ...spring.bouncy, delay: 0.1 }}>
        <Slothy level={levelAfter} size={200} />
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring.soft, delay: 0.35 }}>
        <h1 className="mt-4 text-4xl font-black text-ink">Geschafft!</h1>
        <p className="mt-2 text-bark">
          „{workoutName}“ ist erledigt. Slothy ist stolz auf dich.
        </p>
        {levelUp && (
          <motion.p
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ ...spring.bouncy, delay: 0.8 }}
            className="mx-auto mt-4 inline-block rounded-full bg-sunny px-4 py-1.5 font-black text-ink shadow-pop"
          >
            Level-Up! Level {levelAfter}: {SLOTHY_LEVELS[levelAfter - 1].name}
          </motion.p>
        )}
      </motion.div>
      <motion.div
        className="mt-8 grid w-full max-w-xs grid-cols-2 gap-3"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...spring.soft, delay: 0.5 }}
      >
        <div className="rounded-3xl bg-white p-4 shadow-soft">
          <p className="text-2xl font-black text-forest tabular-nums">{formatDuration(seconds)}</p>
          <p className="text-xs font-bold text-bark">Dauer</p>
        </div>
        <div className="rounded-3xl bg-white p-4 shadow-soft">
          <p className="text-2xl font-black text-coral tabular-nums">{count}</p>
          <p className="text-xs font-bold text-bark">Übungen</p>
        </div>
      </motion.div>
      <motion.div
        className="mt-4 w-full max-w-xs rounded-3xl bg-white p-4 text-left shadow-soft"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...spring.soft, delay: 0.6 }}
      >
        <div className="mb-2 flex justify-between text-sm font-bold">
          <span className="text-ink">Level {levelAfter}: {SLOTHY_LEVELS[levelAfter - 1].name}</span>
          <span className="text-forest">+{LEVEL_RULES.perWorkout} Punkte</span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-sand">
          <motion.div
            className="h-full rounded-full bg-forest"
            initial={{ width: `${Math.max(0, inLevel - LEVEL_RULES.perWorkout) * 5}%` }}
            animate={{ width: `${inLevel * 5}%` }}
            transition={{ duration: 1, delay: 0.9, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
        <p className="mt-2 text-xs text-bark">
          {levelAfter >= 5 ? 'Höchstes Level – Slothy ist ein Superstar!' : `Noch ${20 - inLevel} Punkte bis Level ${levelAfter + 1}`}
        </p>
      </motion.div>
      <motion.div className="mt-6 w-full max-w-xs" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
        <Button fullWidth size="lg" onClick={onDone}>Zu Slothy</Button>
      </motion.div>
    </div>
  )
}

/** Anleitung: erst 3 Zeilen, antippen zeigt alles */
function InstructionText({ text }: { text: string }) {
  const [full, setFull] = useState(false)
  return (
    <button type="button" onClick={() => setFull(!full)} className="mt-6 max-w-sm text-sm leading-relaxed text-bark">
      <span className={full ? '' : 'line-clamp-3'}>{text}</span>
    </button>
  )
}
