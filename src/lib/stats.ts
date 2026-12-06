import type { Session } from '../store/history'
import { dayKey, fitnessPoints, levelFor } from './level'

const DAY = 24 * 60 * 60 * 1000

/** Mitternacht des Tages (lokal) */
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
/** ganze Tage zwischen zwei Daten (lokal, sommerzeitfest) */
export const daysBetween = (a: Date, b: Date) => Math.round((+startOfDay(b) - +startOfDay(a)) / DAY)

/** Menge aller Trainingstage als 'JJJJ-MM-TT' */
export const trainingDays = (sessions: Session[]) => new Set(sessions.map((s) => dayKey(new Date(s.finishedAt))))

/** Tage in Folge mit Training. Zählt bis heute – oder bis gestern, wenn heute noch nichts war. */
export function currentStreak(sessions: Session[], today = new Date()): number {
  const days = trainingDays(sessions)
  const d = startOfDay(today)
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1)
  let n = 0
  while (days.has(dayKey(d))) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}

/** längste Serie überhaupt */
export function bestStreak(sessions: Session[]): number {
  const sorted = [...trainingDays(sessions)].sort()
  let best = 0
  let run = 0
  let prev: Date | null = null
  for (const k of sorted) {
    const [y, m, dd] = k.split('-').map(Number)
    const d = new Date(y, m - 1, dd)
    run = prev && daysBetween(prev, d) === 1 ? run + 1 : 1
    best = Math.max(best, run)
    prev = d
  }
  return best
}

/** Tage seit dem letzten Training (0 = heute), null = noch nie */
export function daysSinceLast(sessions: Session[], today = new Date()): number | null {
  if (sessions.length === 0) return null
  const last = new Date(Math.max(...sessions.map((s) => +new Date(s.finishedAt))))
  return daysBetween(last, today)
}

export function overview(sessions: Session[], today = new Date()) {
  const points = fitnessPoints(sessions, today)
  const level = levelFor(points)
  return {
    points,
    level,
    /** Punkte innerhalb des aktuellen Levels (0–20) */
    inLevel: level >= 5 ? 20 : points - (level - 1) * 20,
    streak: currentStreak(sessions, today),
    best: bestStreak(sessions),
    since: daysSinceLast(sessions, today),
    total: sessions.length,
    minutes: Math.round(sessions.reduce((s, x) => s + x.seconds, 0) / 60),
  }
}

const pick = <T,>(list: T[], seed: number) => list[Math.abs(seed) % list.length]

/** Was Slothy beim Öffnen sagt – abhängig vom Stand. Wechselt täglich, bleibt aber über den Tag gleich. */
export function slothyComment(o: ReturnType<typeof overview>, today = new Date()): string {
  const seed = today.getDate() + today.getMonth() * 31
  if (o.since === null)
    return pick(
      [
        'Hi, ich bin Slothy! Ich häng hier ziemlich krumm rum … trainierst du mit mir?',
        'Mein Rücken fühlt sich an wie ein Fragezeichen. Lass uns das ändern!',
      ],
      seed,
    )
  if (o.since === 0) {
    if (o.streak >= 2) return pick([`${o.streak} Tage am Stück – ich fühl mich schon größer!`, `Serie: ${o.streak} Tage! Ich steh so gerade wie nie.`], seed)
    return pick(['Heute schon trainiert – ich fühl mich viel aufrechter!', 'Danke fürs Training! Mein Nacken sagt: endlich.'], seed)
  }
  if (o.since === 1)
    return o.streak >= 2
      ? `${o.streak} Tage in Folge! Machen wir heute weiter, damit die Serie hält?`
      : pick(['Gestern war super. Heute nochmal? Ich wär dabei!', 'Na, Lust auf eine Runde? Gestern hat richtig gutgetan.'], seed)
  if (o.since <= 4) return pick([`Du warst ${o.since} Tage weg – mein Rücken!`, `${o.since} Tage Pause … ich werd schon wieder ganz krumm.`], seed)
  return pick([`${o.since} Tage! Ich bin fast mit dem Sofa verwachsen.`, `Lange nicht gesehen! ${o.since} Tage … mein Rücken vermisst dich.`], seed)
}

/** Tageszeit-Gruß */
export function greeting(now = new Date()): string {
  const h = now.getHours()
  if (h < 5) return 'Noch wach?'
  if (h < 11) return 'Guten Morgen!'
  if (h < 17) return 'Hallo!'
  if (h < 22) return 'Guten Abend!'
  return 'Gute Nacht bald!'
}
