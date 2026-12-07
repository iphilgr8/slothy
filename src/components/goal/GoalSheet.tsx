import { useEffect, useState } from 'react'
import { useWorkoutStore } from '../../store/workouts'
import { useExercises } from '../../store/exercises'
import { useGoalStore, type Goal } from '../../store/goal'
import { resolveItems, workoutSummary, estimateSeconds } from '../../lib/workout'
import { WEEKDAYS, calendarLink } from '../../lib/goal'
import { askNotifyPermission, backgroundRemindersAvailable, notifyState, type NotifyState } from '../../lib/reminders'
import { haptic } from '../../lib/motion'
import Sheet from '../ui/Sheet'
import Button from '../ui/Button'
import Switch from '../ui/Switch'
import { BellIcon, CalendarIcon, CheckIcon } from '../icons'

type Props = { open: boolean; onClose: () => void; onSaved?: (msg: string) => void }

const DEFAULT: Goal = { workoutId: '', days: [0, 2, 4], time: '18:00', remind: true }

/** Ziel festlegen: Training, Wochentage, Uhrzeit, Erinnerung */
export default function GoalSheet({ open, onClose, onSaved }: Props) {
  const workouts = useWorkoutStore((s) => s.workouts)
  const exercises = useExercises()
  const { goal, setGoal, clear } = useGoalStore()
  const [draft, setDraft] = useState<Goal>(DEFAULT)
  const [perm, setPerm] = useState<NotifyState>('default')
  const [background, setBackground] = useState(true)

  // beim Öffnen mit dem aktuellen Ziel (oder Vorschlag) füllen
  useEffect(() => {
    if (!open) return
    setDraft(goal && workouts.some((w) => w.id === goal.workoutId) ? goal : { ...DEFAULT, workoutId: workouts[0]?.id ?? '' })
    setPerm(notifyState())
    void backgroundRemindersAvailable().then(setBackground)
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  const set = (patch: Partial<Goal>) => setDraft((d) => ({ ...d, ...patch }))
  const toggleDay = (i: number) => {
    haptic()
    set({ days: draft.days.includes(i) ? draft.days.filter((d) => d !== i) : [...draft.days, i].sort() })
  }

  const onRemind = async (on: boolean) => {
    if (on && perm !== 'granted') {
      const p = await askNotifyPermission()
      setPerm(p)
      if (p !== 'granted') return set({ remind: false })
    }
    set({ remind: on })
  }

  const workout = workouts.find((w) => w.id === draft.workoutId)
  const valid = !!workout && draft.days.length > 0 && /^\d\d:\d\d$/.test(draft.time)

  const save = () => {
    if (!valid) return
    setGoal({ ...draft, remind: draft.remind && perm === 'granted' })
    haptic(15)
    onSaved?.('Ziel gespeichert – Slothy hält dich dran!')
    onClose()
  }

  const minutes = workout ? Math.round(estimateSeconds(resolveItems(workout.items, exercises), workout.rest, workout.rounds) / 60) : 10

  return (
    <Sheet open={open} onClose={onClose} title={goal ? 'Ziel ändern' : 'Ziel festlegen'}>
      <h3 className="mb-2 text-xs font-extrabold tracking-widest text-bark uppercase">Welches Training?</h3>
      <div role="radiogroup" aria-label="Training" className="space-y-2">
        {workouts.map((w) => {
          const on = w.id === draft.workoutId
          return (
            <button
              key={w.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => set({ workoutId: w.id })}
              className={`press-soft flex w-full items-center gap-3 rounded-2xl p-3 text-left transition ${on ? 'bg-forest text-white shadow-soft' : 'bg-white text-ink ring-2 ring-sand'}`}
            >
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${on ? 'bg-white text-forest' : 'bg-sand text-transparent'}`}>
                <CheckIcon size={16} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-extrabold break-words">{w.name}</span>
                <span className={`block text-sm ${on ? 'text-white/80' : 'text-bark'}`}>{workoutSummary(w, resolveItems(w.items, exercises))}</span>
              </span>
            </button>
          )
        })}
        {workouts.length === 0 && <p className="text-sm text-bark">Lege zuerst unter „Trainings“ ein Training an.</p>}
      </div>

      <h3 className="mt-6 mb-2 text-xs font-extrabold tracking-widest text-bark uppercase">An welchen Tagen?</h3>
      <div className="flex justify-between gap-1">
        {WEEKDAYS.map((d, i) => {
          const on = draft.days.includes(i)
          return (
            <button
              key={d}
              type="button"
              aria-pressed={on}
              onClick={() => toggleDay(i)}
              className={`press h-11 w-11 rounded-full text-sm font-extrabold transition ${on ? 'bg-forest text-white shadow-pop' : 'bg-white text-bark-dark ring-2 ring-sand'}`}
            >
              {d}
            </button>
          )
        })}
      </div>
      <p className="mt-2 text-xs text-bark">{draft.days.length === 0 ? 'Wähle mindestens einen Tag.' : `${draft.days.length}× pro Woche`}</p>

      <h3 className="mt-6 mb-2 text-xs font-extrabold tracking-widest text-bark uppercase">Erinnerung</h3>
      <div className="space-y-3 rounded-3xl bg-white p-4 shadow-soft">
        <label className="flex items-center justify-between gap-3">
          <span className="font-bold text-ink">Uhrzeit</span>
          <input
            type="time"
            value={draft.time}
            onChange={(e) => set({ time: e.target.value })}
            className="h-11 rounded-2xl bg-cream px-3 text-base font-bold text-ink ring-2 ring-sand outline-none focus:ring-forest"
          />
        </label>
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 font-bold text-ink">
            <BellIcon size={20} className="text-forest" /> Benachrichtigung
          </span>
          <Switch
            label="Benachrichtigung"
            checked={draft.remind && perm === 'granted'}
            disabled={perm === 'unsupported'}
            onChange={(v) => void onRemind(v)}
          />
        </div>
        {perm === 'denied' && (
          <p className="text-xs text-coral-dark">
            Benachrichtigungen sind blockiert. Zum Erlauben: lange auf das Slothy-Symbol am Startbildschirm drücken → „App-Info“ → „Benachrichtigungen“ einschalten. Danach Slothy neu öffnen.
          </p>
        )}
        {perm === 'unsupported' && <p className="text-xs text-bark">Dieser Browser kann keine Benachrichtigungen zeigen. Nimm den Kalender.</p>}
        {perm === 'granted' && draft.remind && (
          <p className="text-xs text-bark">
            {background
              ? 'Android entscheidet selbst, wann Slothy kurz nachsehen darf – die Nachricht kann etwas später kommen. Auf die Minute genau: Kalender.'
              : 'Bei geschlossener App klappt das nur, wenn Slothy auf dem Startbildschirm installiert ist. Auf die Minute genau: Kalender.'}
          </p>
        )}
        <Button
          variant="secondary"
          size="sm"
          fullWidth
          icon={<CalendarIcon size={18} />}
          disabled={!valid}
          onClick={() => workout && window.open(calendarLink(draft, workout, minutes), '_blank', 'noopener')}
        >
          In Google Kalender eintragen
        </Button>
      </div>

      <div className="mt-6 space-y-2">
        <Button fullWidth size="lg" disabled={!valid} onClick={save}>
          Ziel speichern
        </Button>
        {goal && (
          <Button
            fullWidth
            variant="ghost"
            onClick={() => {
              clear()
              onSaved?.('Ziel entfernt')
              onClose()
            }}
          >
            Ziel entfernen
          </Button>
        )}
      </div>
    </Sheet>
  )
}
