import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { useExercises } from '../store/exercises'
import { useWorkoutStore } from '../store/workouts'
import { useHistoryStore } from '../store/history'
import { resolveItems } from '../lib/workout'
import { buildSteps, countsAsExercise, stepSeconds, type Side, type Step } from '../lib/session'
import { sounds, unlockAudio } from '../lib/sound'
import { canSpeak, say, stopSpeaking } from '../lib/speech'
import { useSettingsStore } from '../store/settings'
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
import {
  CheckIcon,
  ClockIcon,
  CloseIcon,
  PauseIcon,
  PlayIcon,
  RepeatIcon,
  RestartIcon,
  SidesIcon,
  SkipIcon,
  SpeakerIcon,
  SpeakerOffIcon,
} from '../components/icons'

const RING_COLOR: Record<Step['kind'], string> = {
  ready: 'var(--color-sunny)',
  work: 'var(--color-forest)',
  rest: 'var(--color-sky)',
  switch: 'var(--color-coral)',
}

/** kurzes Lob nach jeder Übung (Slothy jubelt) */
const PRAISE = ['Stark!', 'Super gemacht!', 'Weiter so!', 'Yeah!', 'Klasse!', 'Du rockst das!', 'Läuft bei dir!']

const sideLabel = (side?: Side) => (side === 'links' ? 'Linke Seite' : side === 'rechts' ? 'Rechte Seite' : '')

/** Was Slothy beim Start eines Schritts ansagt */
function announcement(step: Step, isFirst: boolean): string {
  if (step.kind === 'ready') return `Mach dich bereit. Als Erstes: ${step.next.exercise.name}`
  if (step.kind === 'rest') return `Pause. Als Nächstes: ${step.next.exercise.name}`
  if (step.kind === 'switch') return 'Seite wechseln'
  const ex = step.item.exercise
  const amount = ex.measure === 'reps' ? `${step.item.amount} Wiederholungen` : `${step.item.amount} Sekunden`
  if (step.side === 'rechts') return `Rechte Seite. ${amount}`
  const side = step.side === 'links' ? ', linke Seite' : ''
  return `${isFirst ? 'Los geht’s! ' : ''}${ex.name}${side}. ${amount}`
}

export default function TrainingPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const exercises = useExercises()
  const workout = useWorkoutStore((s) => s.workouts.find((w) => w.id === id))
  const sessions = useHistoryStore((s) => s.sessions)
  const addSession = useHistoryStore((s) => s.add)
  const voice = useSettingsStore((s) => s.voice)
  const setVoice = useSettingsStore((s) => s.setVoice)

  const steps = useMemo(
    () => (workout ? buildSteps(resolveItems(workout.items, exercises), workout.rest, workout.rounds) : []),
    // Ablauf beim Start festlegen, nicht bei späteren Änderungen
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [workout?.id],
  )
  const workCount = steps.filter(countsAsExercise).length
  const level = useMemo(() => levelFor(fitnessPoints(sessions)), [sessions])

  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [extra, setExtra] = useState(0)
  const [leftMs, setLeftMs] = useState(() => (steps[0] ? (stepSeconds(steps[0]) ?? 0) * 1000 : 0))
  const [finished, setFinished] = useState<null | Omit<FinishedProps, 'workoutName' | 'count' | 'onDone'>>(null)
  const [confirmQuit, setConfirmQuit] = useState(false)
  const [cheer, setCheer] = useState<{ key: number; text: string } | null>(null)

  const endAt = useRef<number | null>(null)
  const lastTick = useRef(0)
  const startedAt = useRef(Date.now())
  const pausedMs = useRef(0)
  const pausedSince = useRef<number | null>(null)
  const voiceRef = useRef(voice)
  voiceRef.current = voice

  useWakeLock(!finished)
  useEffect(() => () => stopSpeaking(), [])

  const speak = useCallback((text: string) => {
    if (voiceRef.current) say(text)
  }, [])

  const step = steps[index]
  const baseSeconds = step ? stepSeconds(step) : null
  const total = baseSeconds === null ? null : baseSeconds + extra

  const finish = useCallback(() => {
    const now = Date.now()
    const seconds = Math.round((now - startedAt.current - pausedMs.current) / 1000)
    const levelBefore = levelFor(fitnessPoints(sessions))
    const s = addSession({ workoutId: workout!.id, name: workout!.name, seconds, exercises: workCount })
    const points = fitnessPoints([...sessions, s])
    const levelAfter = levelFor(points)
    sounds.done()
    speak(levelAfter > levelBefore ? `Geschafft! Level ${levelAfter}! Slothy ist mega stolz auf dich.` : 'Geschafft! Super gemacht.')
    setFinished({ seconds, levelBefore, levelAfter, points, first: sessions.length === 0 })
  }, [sessions, addSession, workout, workCount, speak])

  const goTo = useCallback(
    (n: number, praise = true) => {
      const prev = steps[index]
      // nach jeder fertigen Übung jubelt Slothy kurz (nicht beim Überspringen)
      if (praise && prev?.kind === 'work' && n > index && n < steps.length) {
        setCheer({ key: Date.now(), text: PRAISE[Math.floor(Math.random() * PRAISE.length)] })
      }
      if (n >= steps.length) return finish()
      const next = steps[Math.max(0, n)]
      const secs = stepSeconds(next)
      endAt.current = secs === null ? null : Date.now() + secs * 1000
      lastTick.current = 0
      setExtra(0)
      setLeftMs((secs ?? 0) * 1000)
      setIndex(Math.max(0, n))
      if (pausedSince.current !== null) {
        pausedMs.current += Date.now() - pausedSince.current
        pausedSince.current = null
      }
      setPaused(false)
      if (next.kind === 'work') sounds.go()
      else if (next.kind === 'rest') sounds.rest()
      else if (next.kind === 'switch') sounds.switchSide()
      speak(announcement(next, n === 1))
    },
    [steps, index, finish, speak],
  )

  // erster Schritt startet sofort
  useEffect(() => {
    unlockAudio()
    if (steps[0]) {
      endAt.current = Date.now() + (stepSeconds(steps[0]) ?? 0) * 1000
      speak(announcement(steps[0], true))
    }
  }, [steps, speak])

  // Slothys Jubel nach kurzer Zeit wieder ausblenden
  useEffect(() => {
    if (!cheer) return
    const t = setTimeout(() => setCheer(null), 1800)
    return () => clearTimeout(t)
  }, [cheer])

  // Uhr: läuft über die echte Zeit, damit nichts driftet (auch wenn das Handy kurz drosselt)
  useEffect(() => {
    if (paused || finished || endAt.current === null) return
    let raf = 0
    const loop = () => {
      const rem = endAt.current! - Date.now()
      setLeftMs(Math.max(0, rem))
      const sec = Math.ceil(rem / 1000)
      if (sec !== lastTick.current) {
        if (sec <= 3 && sec > 0) sounds.tick()
        // bei längeren Übungen: Ansage 10 Sekunden vor Schluss
        if (sec === 10 && steps[index]?.kind === 'work' && (total ?? 0) >= 25) speak('Noch zehn Sekunden')
        lastTick.current = sec
      }
      if (rem <= 0) return goTo(index + 1)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [index, paused, finished, goTo, steps, total, speak])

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
      stopSpeaking()
    }
  }

  /** V1: aktuelle Übung von vorn beginnen */
  const restart = () => {
    unlockAudio()
    haptic(15)
    goTo(index)
  }

  /** V7: Pause um 10 Sekunden verlängern */
  const longerRest = () => {
    haptic()
    setExtra((e) => e + 10)
    if (endAt.current !== null) endAt.current += 10_000
    setLeftMs((ms) => ms + 10_000)
  }

  const toggleVoice = () => {
    haptic()
    if (voice) stopSpeaking()
    else say('Sprachansage an')
    setVoice(!voice)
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
  // erledigte Übungen (links + rechts zählen zusammen als eine)
  const doneWork = steps.slice(0, index).filter((s) => s.kind === 'work' && s.side !== 'links').length
  const nextWork = steps.slice(index + 1).find((s) => s.kind === 'work' && s.side !== 'rechts') as Extract<Step, { kind: 'work' }> | undefined
  const shown = step.kind === 'work' ? step.item : step.next
  const isReps = step.kind === 'work' && total === null
  const round = step.kind === 'ready' ? 1 : step.round
  const upcoming = step.kind === 'rest' || step.kind === 'ready' ? step.next : null

  const headline =
    step.kind === 'ready'
      ? 'Mach dich bereit'
      : step.kind === 'rest'
        ? 'Pause – gleich kommt'
        : step.kind === 'switch'
          ? 'Seite wechseln'
          : isReps
            ? `${step.item.amount} Wiederholungen${step.side ? ` · ${step.side}` : ''}`
            : step.side
              ? sideLabel(step.side)
              : 'Los geht’s'
  const headlineColor = { ready: 'text-sunny', rest: 'text-sky', switch: 'text-coral', work: 'text-coral' }[step.kind]

  return (
    <div className="flex min-h-[calc(100dvh-3rem)] flex-col">
      {/* Kopfzeile */}
      <div className="flex items-center gap-3">
        <IconButton label="Training beenden" icon={<CloseIcon />} onClick={() => setConfirmQuit(true)} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-extrabold text-ink">{workout.name}</p>
          <div className="mt-1 flex gap-1">
            {Array.from({ length: workCount }, (_, i) => (
              <span
                key={i}
                className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${
                  i < doneWork ? 'bg-forest' : i === doneWork && (step.kind === 'work' || step.kind === 'switch') ? 'bg-coral' : 'bg-sand'
                }`}
              />
            ))}
          </div>
        </div>
        {workout.rounds > 1 && (
          <span className="rounded-full bg-card px-3 py-1 text-sm font-extrabold text-bark-dark shadow-soft tabular-nums">
            Runde {round}/{workout.rounds}
          </span>
        )}
        {canSpeak() && (
          <IconButton
            label={voice ? 'Sprachansage aus' : 'Sprachansage an'}
            icon={voice ? <SpeakerIcon size={22} /> : <SpeakerOffIcon size={22} />}
            className={voice ? '' : 'opacity-60'}
            onClick={toggleVoice}
          />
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
          <p className={`mb-3 flex items-center gap-1.5 text-sm font-extrabold tracking-widest uppercase ${headlineColor}`}>
            {(step.kind === 'switch' || (step.kind === 'work' && step.side)) && <SidesIcon size={18} />}
            {headline}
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

          {step.kind === 'switch' && (
            <p className="mt-6 text-base font-bold text-bark-dark">Gleich kommt die rechte Seite.</p>
          )}

          {/* V7: in der Pause zeigen, was als Nächstes kommt */}
          {upcoming && (
            <div className="mt-6 flex flex-col items-center gap-3">
              <span className="flex items-center gap-1.5 rounded-full bg-card px-4 py-1.5 text-sm font-extrabold text-bark-dark shadow-soft">
                {upcoming.exercise.measure === 'reps' ? <RepeatIcon size={18} /> : <ClockIcon size={18} />}
                {upcoming.exercise.measure === 'reps' ? `${upcoming.amount} Wdh.` : formatDuration(upcoming.amount)}
                {upcoming.exercise.sides && ' je Seite'}
              </span>
              {upcoming.exercise.instructions && <InstructionText text={upcoming.exercise.instructions} className="mt-0" />}
            </div>
          )}

          {step.kind === 'work' && shown.exercise.instructions && (
            <InstructionText text={shown.exercise.instructions} />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Vorschau */}
      {step.kind === 'work' && (
        <div className="mb-4 flex items-center gap-3 rounded-3xl bg-card/70 p-3 pr-4">
          {step.side === 'links' ? (
            <p className="flex-1 text-center text-sm font-extrabold text-bark-dark">Danach: dieselbe Übung rechts</p>
          ) : nextWork ? (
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
            {step.kind === 'work' ? (
              <IconButton label="Übung neu starten" icon={<RestartIcon />} className="h-14! w-14!" onClick={restart} />
            ) : step.kind === 'rest' ? (
              <button
                onClick={longerRest}
                aria-label="Pause 10 Sekunden länger"
                className="press flex h-14 w-14 items-center justify-center rounded-full bg-card text-sm font-black text-sky ring-2 ring-sand"
              >
                +10 s
              </button>
            ) : (
              <span className="w-14" />
            )}
            <IconButton
              label={paused ? 'Weiter' : 'Pause'}
              tone={paused ? 'coral' : 'forest'}
              size="lg"
              className="h-20! w-20!"
              icon={paused ? <PlayIcon size={34} /> : <PauseIcon size={34} />}
              onClick={togglePause}
            />
            <IconButton label="Überspringen" icon={<SkipIcon />} className="h-14! w-14!" onClick={() => { haptic(); goTo(index + 1, false) }} />
          </>
        )}
      </div>
      {isReps && (
        <div className="mt-1 flex justify-center gap-6">
          <button onClick={restart} className="text-sm font-bold text-bark underline underline-offset-4">
            Neu starten
          </button>
          <button onClick={() => goTo(index + 1, false)} className="text-sm font-bold text-bark underline underline-offset-4">
            Überspringen
          </button>
        </div>
      )}

      <AnimatePresence>
        {paused && (
          <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-2 text-center text-sm font-bold text-coral">
            Pausiert – tippe auf ▶, um weiterzumachen
          </motion.p>
        )}
      </AnimatePresence>

      {/* V3: Slothy jubelt kurz nach jeder Übung */}
      <AnimatePresence>
        {cheer && (
          <motion.div
            key={cheer.key}
            className="pointer-events-none fixed inset-x-0 bottom-32 z-40 mx-auto flex w-fit items-center gap-2 rounded-full bg-card py-1.5 pr-5 pl-2 shadow-soft"
            initial={{ y: 40, opacity: 0, scale: 0.7 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
            transition={spring.bouncy}
          >
            <Slothy level={level} size={56} mood="cheer" animated={false} />
            <span className="text-lg font-black text-forest">{cheer.text}</span>
          </motion.div>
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

type FinishedProps = {
  workoutName: string
  count: number
  seconds: number
  levelBefore: number
  levelAfter: number
  points: number
  /** allererstes Training */
  first: boolean
  onDone: () => void
}

/** Slothys Kommentar auf dem Erfolgs-Screen – immer aufmunternd, auch in Level 1 */
function finishedMessage(first: boolean, levelUp: boolean, level: number): { bubble: string; text: string } {
  if (levelUp) return { bubble: 'Wuhuu, Level-Up!', text: 'Slothy wächst über sich hinaus – dank dir!' }
  if (first) return { bubble: 'Juhu, unser erstes Training!', text: 'Der Anfang ist gemacht. Mit jedem Training richtet sich Slothy ein Stück mehr auf.' }
  if (level <= 2) return { bubble: 'Ahh, das tat gut!', text: 'Slothy fühlt sich schon lockerer. Bleib dran, dann wird aus dem Buckel bald ein stolzer Rücken.' }
  return { bubble: 'High five!', text: 'Slothy ist stolz auf dich.' }
}

function Finished({ workoutName, count, seconds, levelBefore, levelAfter, points, first, onDone }: FinishedProps) {
  const levelUp = levelAfter > levelBefore
  const inLevel = levelAfter >= 5 ? 20 : points - (levelAfter - 1) * 20
  const msg = finishedMessage(first, levelUp, levelAfter)
  const [cheerKey, setCheerKey] = useState(0)
  return (
    <div className="flex min-h-[calc(100dvh-3rem)] flex-col items-center justify-center text-center">
      <Confetti count={levelUp ? 80 : 45} />
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.8 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ ...spring.bouncy, delay: 0.5 }}
        className="relative mb-1 rounded-3xl bg-card px-5 py-2.5 font-extrabold text-ink shadow-soft"
      >
        {msg.bubble}
        <span className="absolute -bottom-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 bg-card" />
      </motion.div>
      <motion.button
        aria-label="Slothy jubeln lassen"
        onClick={() => {
          haptic(12)
          setCheerKey((k) => k + 1)
        }}
        initial={{ scale: 0.3, rotate: -12, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ ...spring.bouncy, delay: 0.1 }}
      >
        <Slothy key={cheerKey} level={levelAfter} size={200} mood="cheer" />
      </motion.button>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring.soft, delay: 0.35 }}>
        <h1 className="mt-2 text-4xl font-black text-ink">Geschafft!</h1>
        <p className="mx-auto mt-2 max-w-xs text-bark">
          „{workoutName}“ ist erledigt. {msg.text}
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
        className="mt-6 grid w-full max-w-xs grid-cols-2 gap-3"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...spring.soft, delay: 0.5 }}
      >
        <div className="rounded-3xl bg-card p-4 shadow-soft">
          <p className="text-2xl font-black text-forest tabular-nums">{formatDuration(seconds)}</p>
          <p className="text-xs font-bold text-bark">Dauer</p>
        </div>
        <div className="rounded-3xl bg-card p-4 shadow-soft">
          <p className="text-2xl font-black text-coral tabular-nums">{count}</p>
          <p className="text-xs font-bold text-bark">Übungen</p>
        </div>
      </motion.div>
      <motion.div
        className="mt-4 w-full max-w-xs rounded-3xl bg-card p-4 text-left shadow-soft"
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
          {levelAfter >= 5
            ? 'Höchstes Level – Slothy ist ein Superstar!'
            : `Noch ${20 - inLevel} Punkte bis „${SLOTHY_LEVELS[levelAfter].name}“ – also ca. ${Math.ceil((20 - inLevel) / LEVEL_RULES.perWorkout)} ${Math.ceil((20 - inLevel) / LEVEL_RULES.perWorkout) === 1 ? 'Training' : 'Trainings'}`}
        </p>
      </motion.div>
      <motion.div className="mt-6 w-full max-w-xs" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
        <Button fullWidth size="lg" onClick={onDone}>Zu Slothy</Button>
      </motion.div>
    </div>
  )
}

/** Anleitung: erst 3 Zeilen, antippen zeigt alles */
function InstructionText({ text, className = 'mt-6' }: { text: string; className?: string }) {
  const [full, setFull] = useState(false)
  return (
    <button type="button" onClick={() => setFull(!full)} className={`${className} max-w-sm text-sm leading-relaxed text-bark`}>
      <span className={full ? '' : 'line-clamp-3'}>{text}</span>
    </button>
  )
}
