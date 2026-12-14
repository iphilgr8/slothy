import type { Goal } from '../store/goal'
import type { Session } from '../store/history'
import type { Workout } from '../data/types'
import { dayKey } from './level'

export const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']
const LONG = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag']
const RRULE_DAYS = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU']

/** Wochentag mit Montag = 0 */
export const weekday = (d: Date) => (d.getDay() + 6) % 7

/** Montag der Woche (Mitternacht) */
export function startOfWeek(d = new Date()) {
  const m = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  m.setDate(m.getDate() - weekday(m))
  return m
}

/** „Mo, Mi, Fr“ bzw. „jeden Tag“ */
export function daysLabel(days: number[]) {
  const sorted = [...days].sort()
  if (sorted.length === 7) return 'jeden Tag'
  if (sorted.join() === '0,1,2,3,4') return 'Mo–Fr'
  if (sorted.length === 1) return `jeden ${LONG[sorted[0]]}`
  return sorted.map((d) => WEEKDAYS[d]).join(', ')
}

export type WeekDay = { key: string; label: string; planned: boolean; done: boolean; today: boolean; past: boolean }

/** Diese Woche (Mo–So): geplante Tage und Tage, an denen das Ziel-Training gemacht wurde */
export function goalWeek(goal: Goal, sessions: Session[], now = new Date()) {
  const doneKeys = new Set(sessions.filter((s) => s.workoutId === goal.workoutId).map((s) => dayKey(new Date(s.finishedAt))))
  const todayKey = dayKey(now)
  const start = startOfWeek(now)
  const days: WeekDay[] = WEEKDAYS.map((label, i) => {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    const key = dayKey(d)
    return { key, label, planned: goal.days.includes(i), done: doneKeys.has(key), today: key === todayKey, past: key < todayKey }
  })
  const done = days.filter((d) => d.done).length
  const target = goal.days.length
  const today = days.find((d) => d.today)!
  return { days, done, target, reached: done >= target, todayPlanned: today.planned, todayDone: today.done }
}

/** Was Slothy zum Ziel sagt – oder null, wenn gerade nichts Besonderes ansteht */
export function goalComment(goal: Goal, workout: Workout, sessions: Session[], now = new Date()): string | null {
  const w = goalWeek(goal, sessions, now)
  const seed = now.getDate()
  if (w.todayDone && w.reached) return seed % 2 ? 'Wochenziel geschafft! Ich bin so stolz, ich könnt glatt aufstehen.' : `${w.done} von ${w.target} – Wochenziel erreicht! Kuchen? Nein, Dehnen.`
  if (w.todayDone) return `„${workout.name}“ erledigt – noch ${w.target - w.done} diese Woche!`
  if (!w.todayPlanned || w.reached) return null
  const [h, m] = goal.time.split(':').map(Number)
  const due = now.getHours() * 60 + now.getMinutes() >= h * 60 + m
  return due
    ? seed % 2
      ? `Es ist ${goal.time} durch – Zeit für „${workout.name}“! Ich wart schon.`
      : `Heute steht „${workout.name}“ an. Ich hab mich schon gestreckt!`
    : `Heute um ${goal.time}: „${workout.name}“. Ich freu mich drauf!`
}

const pad = (n: number) => String(n).padStart(2, '0')
const stamp = (d: Date) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`

/**
 * Link, der in Google Kalender einen wiederkehrenden Termin mit dem Training anlegt.
 * Der Kalender erinnert zuverlässig – auch wenn Slothy geschlossen ist.
 */
export function calendarLink(goal: Goal, workout: Workout, minutes: number, appUrl = location.origin) {
  const [h, m] = goal.time.split(':').map(Number)
  // erster Termin: nächster gewählter Wochentag ab heute
  const first = new Date()
  first.setHours(h, m, 0, 0)
  for (let i = 0; i < 7 && !goal.days.includes(weekday(first)); i++) first.setDate(first.getDate() + 1)
  const end = new Date(first.getTime() + Math.max(10, minutes) * 60000)
  const byDay = [...goal.days].sort().map((d) => RRULE_DAYS[d]).join(',')
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `Slothy: ${workout.name}`,
    details: `Zeit für dein Haltungstraining mit Slothy! ${appUrl}/`,
    dates: `${stamp(first)}/${stamp(end)}`,
    ctz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    recur: `RRULE:FREQ=WEEKLY;BYDAY=${byDay}`,
  })
  return `https://calendar.google.com/calendar/render?${params}`
}
