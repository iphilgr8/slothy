import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { useHistoryStore, type Session } from '../store/history'
import { overview, daysBetween } from '../lib/stats'
import { dayKey } from '../lib/level'
import { formatDuration } from '../lib/format'
import { haptic, spring } from '../lib/motion'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Toast from '../components/ui/Toast'
import SwipeToDelete from '../components/ui/SwipeToDelete'
import AnimatedList from '../components/ui/AnimatedList'
import Slothy from '../components/Slothy'
import BackupCard from '../components/BackupCard'
import SettingsCard from '../components/SettingsCard'
import { BackIcon, CheckIcon, ClockIcon, FlameIcon, TrophyIcon } from '../components/icons'

const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']
const monthName = (d: Date) => d.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })

function dayLabel(d: Date, today = new Date()): string {
  const diff = daysBetween(d, today)
  if (diff === 0) return 'Heute'
  if (diff === 1) return 'Gestern'
  return d.toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short' })
}

export default function ProgressPage() {
  const navigate = useNavigate()
  const { sessions, remove, restore } = useHistoryStore()
  const o = useMemo(() => overview(sessions), [sessions])
  const [deleted, setDeleted] = useState<Session | null>(null)
  const hideToast = useCallback(() => setDeleted(null), [])
  const recent = useMemo(() => [...sessions].reverse().slice(0, 20), [sessions])

  if (sessions.length === 0) {
    return (
      <div>
        <PageHeader title="Fortschritt" />
        <div className="flex flex-col items-center rounded-[2rem] bg-sand/70 p-6 text-center">
          <Slothy level={1} size={160} />
          <p className="mt-3 font-extrabold text-ink">Hier ist noch alles leer.</p>
          <p className="mt-1 text-sm text-bark">Nach deinem ersten Training siehst du hier Serie, Kalender und Verlauf.</p>
          <Button className="mt-5" onClick={() => navigate('/trainings')}>Training aussuchen</Button>
        </div>
        <BackupCard />
        <SettingsCard />
      </div>
    )
  }

  return (
    <div>
      <PageHeader title="Fortschritt" subtitle="Jeder Tag zählt – Slothy merkt sich alles." />

      <div className="grid grid-cols-2 gap-3">
        <Stat tone="coral" icon={<FlameIcon size={20} />} value={o.streak} label={o.streak === 1 ? 'Tag Serie' : 'Tage Serie'} delay={0} />
        <Stat tone="sunny" icon={<TrophyIcon size={20} />} value={o.best} label="beste Serie" delay={0.05} />
        <Stat tone="forest" icon={<CheckIcon size={20} />} value={o.total} label={o.total === 1 ? 'Training' : 'Trainings'} delay={0.1} />
        <Stat tone="sky" icon={<ClockIcon size={20} />} value={o.minutes} label="Minuten" delay={0.15} />
      </div>

      <Calendar sessions={sessions} />

      <h2 className="mt-8 mb-3 text-xs font-extrabold tracking-widest text-bark uppercase">Verlauf</h2>
      <AnimatedList
        className="grid gap-2"
        items={recent}
        getKey={(s) => s.id}
        render={(s) => (
          <SwipeToDelete
            onDelete={() => {
              remove(s.id)
              setDeleted(s)
            }}
          >
            <div className="flex items-center gap-3 rounded-3xl bg-card p-3 pr-4 shadow-soft">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-forest-soft text-forest"><CheckIcon size={22} /></div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-extrabold text-ink">{s.name}</p>
                <p className="text-sm text-bark">
                  {dayLabel(new Date(s.finishedAt))}, {new Date(s.finishedAt).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr
                </p>
              </div>
              <div className="text-right">
                <p className="font-extrabold text-ink tabular-nums">{formatDuration(s.seconds)}</p>
                <p className="text-xs text-bark">{s.exercises} Übungen</p>
              </div>
            </div>
          </SwipeToDelete>
        )}
      />
      {sessions.length > recent.length && <p className="mt-3 text-center text-xs text-bark">Die letzten {recent.length} von {sessions.length} Trainings</p>}
      <p className="mt-3 text-center text-xs text-bark">Versehentlich gespeichert? Eintrag nach links wischen.</p>

      <BackupCard />
      <SettingsCard />

      <AnimatePresence>
        {deleted && (
          <Toast
            key={deleted.id}
            message="Eintrag gelöscht"
            actionLabel="Rückgängig"
            onAction={() => {
              restore(deleted)
              setDeleted(null)
            }}
            onClose={hideToast}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

const STAT_TONES = {
  coral: 'bg-coral-soft text-coral-dark',
  sunny: 'bg-sunny-soft text-bark-dark',
  forest: 'bg-forest-soft text-forest-dark',
  sky: 'bg-sky-soft text-sky',
}

function Stat({ tone, icon, value, label, delay }: { tone: keyof typeof STAT_TONES; icon: ReactNode; value: number; label: string; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ ...spring.bouncy, delay }}
      className={`rounded-3xl p-4 ${STAT_TONES[tone]}`}
    >
      <div className="flex items-center gap-1.5 text-sm font-bold">
        {icon}
        {label}
      </div>
      <p className="mt-1 text-4xl font-black text-ink tabular-nums">{value}</p>
    </motion.div>
  )
}

function Calendar({ sessions }: { sessions: Session[] }) {
  const today = new Date()
  const [offset, setOffset] = useState(0)
  const [dir, setDir] = useState(1)
  const month = new Date(today.getFullYear(), today.getMonth() + offset, 1)

  const counts = useMemo(() => {
    const m = new Map<string, number>()
    for (const s of sessions) {
      const k = dayKey(new Date(s.finishedAt))
      m.set(k, (m.get(k) ?? 0) + 1)
    }
    return m
  }, [sessions])

  const first = sessions.length ? new Date(Math.min(...sessions.map((s) => +new Date(s.finishedAt)))) : today
  const canBack = month > new Date(first.getFullYear(), first.getMonth(), 1)
  const lead = (month.getDay() + 6) % 7 // Montag = 0
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const trainedThisMonth = Array.from({ length: daysInMonth }, (_, i) => dayKey(new Date(month.getFullYear(), month.getMonth(), i + 1))).filter((k) =>
    counts.has(k),
  ).length

  const go = (d: number) => {
    haptic()
    setDir(d)
    setOffset((x) => x + d)
  }

  return (
    <section className="mt-6 overflow-hidden rounded-3xl bg-card p-4 shadow-soft">
      <div className="mb-3 flex items-center justify-between">
        <button onClick={() => go(-1)} disabled={!canBack} aria-label="Vorheriger Monat" className="press flex h-9 w-9 items-center justify-center rounded-full bg-sand text-bark-dark disabled:opacity-30">
          <BackIcon size={18} />
        </button>
        <div className="text-center">
          <p className="font-extrabold text-ink capitalize">{monthName(month)}</p>
          <p className="text-xs text-bark">{trainedThisMonth} {trainedThisMonth === 1 ? 'Trainingstag' : 'Trainingstage'}</p>
        </div>
        <button onClick={() => go(1)} disabled={offset >= 0} aria-label="Nächster Monat" className="press flex h-9 w-9 items-center justify-center rounded-full bg-sand text-bark-dark disabled:opacity-30">
          <BackIcon size={18} className="rotate-180" />
        </button>
      </div>

      <div className="mb-1 grid grid-cols-7 text-center text-xs font-bold text-bark">
        {WEEKDAYS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <AnimatePresence mode="popLayout" initial={false} custom={dir}>
        <motion.div
          key={offset}
          custom={dir}
          initial={{ opacity: 0, x: dir * 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: dir * -50 }}
          transition={spring.soft}
          className="grid grid-cols-7 gap-y-1.5"
        >
          {Array.from({ length: lead }, (_, i) => (
            <span key={`x${i}`} />
          ))}
          {Array.from({ length: daysInMonth }, (_, i) => {
            const d = new Date(month.getFullYear(), month.getMonth(), i + 1)
            const k = dayKey(d)
            const n = counts.get(k) ?? 0
            const isToday = k === dayKey(today)
            const future = d > today
            return (
              <div key={k} className="flex justify-center">
                <motion.span
                  initial={n ? { scale: 0 } : false}
                  animate={{ scale: 1 }}
                  transition={{ ...spring.bouncy, delay: n ? 0.1 + i * 0.012 : 0 }}
                  className={`relative flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold tabular-nums ${
                    n ? 'bg-forest text-white' : future ? 'text-bark/40' : 'text-bark-dark'
                  } ${isToday ? 'ring-2 ring-coral ring-offset-2 ring-offset-card' : ''}`}
                >
                  {i + 1}
                  {n > 1 && (
                    <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-sunny px-1 text-[10px] font-black text-ink">{n}</span>
                  )}
                </motion.span>
              </div>
            )
          })}
        </motion.div>
      </AnimatePresence>
    </section>
  )
}
