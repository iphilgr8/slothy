import { motion } from 'motion/react'
import type { Workout } from '../../data/types'
import type { Goal } from '../../store/goal'
import type { Session } from '../../store/history'
import type { ResolvedItem } from '../../lib/workout'
import { workoutSummary } from '../../lib/workout'
import { daysLabel, goalWeek } from '../../lib/goal'
import { spring } from '../../lib/motion'
import IconButton from '../ui/IconButton'
import { BellIcon, CheckIcon, EditIcon, PlayIcon, TargetIcon } from '../icons'

type Props = {
  goal: Goal
  workout: Workout
  items: ResolvedItem[]
  sessions: Session[]
  onStart: () => void
  onEdit: () => void
}

/** Das Trainingsziel auf der Startseite: Training, Plan, Wochenfortschritt, Start-Knopf */
export default function GoalCard({ goal, workout, items, sessions, onStart, onEdit }: Props) {
  const week = goalWeek(goal, sessions)
  const status = week.reached
    ? 'Wochenziel geschafft!'
    : week.todayDone
      ? 'Heute erledigt'
      : week.todayPlanned
        ? `Heute dran · ${goal.time}`
        : `${week.done} von ${week.target} diese Woche`

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...spring.soft, delay: 0.25 }}
      className="mt-4 rounded-3xl bg-forest p-5 text-white shadow-soft"
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-xs font-extrabold tracking-widest text-white/70 uppercase">
            <TargetIcon size={14} /> Mein Ziel
          </p>
          <p className="mt-0.5 text-xl leading-tight font-black break-words">{workout.name}</p>
          <p className="mt-1 text-sm text-white/80">{workoutSummary(workout, items)}</p>
          <p className="mt-1 flex items-center gap-1 text-sm text-white/80">
            {daysLabel(goal.days)} · {goal.time}
            {goal.remind && <BellIcon size={14} aria-label="mit Erinnerung" />}
          </p>
        </div>
        <button onClick={onEdit} aria-label="Ziel ändern" className="press -mt-1 -mr-1 rounded-full p-2 text-white/80 hover:bg-white/10">
          <EditIcon size={20} />
        </button>
      </div>

      <div className="mt-4 flex justify-between gap-1" aria-label={`${week.done} von ${week.target} Trainings diese Woche`}>
        {week.days.map((d, i) => (
          <div key={d.key} className="flex flex-col items-center gap-1">
            <motion.span
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ ...spring.bouncy, delay: 0.3 + i * 0.04 }}
              className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-extrabold ${
                d.done
                  ? 'bg-sunny text-ink'
                  : d.planned
                    ? d.past
                      ? 'bg-white/10 text-white/50 ring-2 ring-white/25'
                      : 'bg-white/15 text-white ring-2 ring-white/60'
                    : 'text-white/40'
              } ${d.today ? 'outline-2 outline-offset-2 outline-white' : ''}`}
            >
              {d.done ? <CheckIcon size={18} /> : d.label}
            </motion.span>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-extrabold">{status}</p>
          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-white/20">
            <motion.div
              className="h-full rounded-full bg-sunny"
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, (week.done / week.target) * 100)}%` }}
              transition={{ duration: 0.9, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
        </div>
        <IconButton label={`${workout.name} starten`} tone="coral" size="lg" icon={<PlayIcon size={28} />} onClick={onStart} />
      </div>
    </motion.section>
  )
}

/** Hinweis, solange noch kein Ziel festgelegt ist */
export function GoalPrompt({ onSet }: { onSet: () => void }) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...spring.soft, delay: 0.3 }}
      onClick={onSet}
      className="press-soft mt-4 flex w-full items-center gap-4 rounded-3xl bg-sunny-soft p-5 text-left shadow-soft"
    >
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sunny text-ink">
        <TargetIcon size={26} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-black text-ink">Setz dir ein Ziel</span>
        <span className="block text-sm text-bark-dark">Training und Tage wählen – Slothy erinnert dich.</span>
      </span>
    </motion.button>
  )
}
