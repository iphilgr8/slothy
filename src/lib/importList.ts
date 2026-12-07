import type { Category, Exercise, Measure } from '../data/types'

/**
 * Liest Übungen aus eingefügtem Text, z. B.
 * - Kapitel aus einer YouTube-Beschreibung: „0:45 Plank“ (Dauer = Abstand zum nächsten Kapitel)
 * - einer Liste: „Plank – 45 s“, „12x Kniebeugen“, „Pause 15 s“, „3 Runden“
 */

export type ParsedItem = {
  name: string
  measure?: Measure
  /** Sekunden bzw. Wiederholungen */
  amount?: number
}

export type ParsedList = {
  items: ParsedItem[]
  rest?: number
  rounds?: number
  /** true = Kapitel mit Zeitstempeln erkannt */
  chapters: boolean
}

const TIMESTAMP = /^\s*(?:[-–•*·]\s*)?[[(]?((?:\d{1,2}:)?\d{1,2}:\d{2})[\])]?\s*(?:[-–—:|.)]\s*)?(.*)$/
const BULLET = /^\s*(?:[-–—•*·▶►✅✔️☑︎]+|\d{1,2}[.)]|#\d+)\s*/u
const SKIP_CHAPTER = /^(intro|outro|einleitung|einführung|begrüßung|willkommen|welcome|start|ende|end|abspann|fazit|finish|cool ?down ende)\b/i
const REST = /^(pause|rest|break|erholung|ausruhen|verschnaufen|trinkpause)\b/i
const ROUNDS = /(\d+)\s*(?:runden|runde|rounds?|durchgänge|durchgaenge|zirkel|sets?|sätze)\b/i

const toSeconds = (ts: string) => ts.split(':').reduce((sum, part) => sum * 60 + Number(part), 0)
const roundTo5 = (s: number) => Math.min(600, Math.max(5, Math.round(s / 5) * 5))
const median = (list: number[]) => {
  const s = [...list].sort((a, b) => a - b)
  return s[Math.floor(s.length / 2)]
}

/** Menge („45 s“, „1 min“, „12x“, „3x10“) aus einem Text holen und den Rest als Namen zurückgeben */
export function splitAmount(text: string): ParsedItem {
  let name = text
  let measure: Measure | undefined
  let amount: number | undefined
  const take = (re: RegExp, fn: (m: RegExpMatchArray) => void) => {
    if (measure) return
    const m = name.match(re)
    if (!m) return
    fn(m)
    name = name.replace(m[0], ' ')
  }
  take(/\b\d+\s*[x×]\s*(\d+)\b/i, (m) => { measure = 'reps'; amount = Number(m[1]) })
  take(/(\d+(?:[.,]\d+)?)\s*(?:minuten|minute|min\.?)(?![a-zäöü])/i, (m) => { measure = 'time'; amount = Math.round(Number(m[1].replace(',', '.')) * 60) })
  take(/(\d+)\s*(?:sekunden|sekunde|sek\.?|secs?|seconds?|s)(?![a-zäöü])/i, (m) => { measure = 'time'; amount = Number(m[1]) })
  take(/(\d+)\s*(?:[x×]|mal|wdh\.?|wiederholungen|reps?|repetitions|times)(?![a-zäöü])/i, (m) => { measure = 'reps'; amount = Number(m[1]) })
  take(/(?:^|\s)[x×]\s*(\d+)\b/i, (m) => { measure = 'reps'; amount = Number(m[1]) })
  name = name.replace(/\s+/g, ' ').replace(/^[\s\-–—:|,.()]+|[\s\-–—:|,(]+$/g, '').trim()
  return { name, measure, amount: amount && amount > 0 ? amount : undefined }
}

const looksLikeText = (line: string) =>
  /https?:\/\/|www\.|@|#\w/.test(line) || line.length > 70 || /:\s*$/.test(line)

export function parseList(text: string): ParsedList {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
  const roundsMatch = lines.map((l) => l.match(ROUNDS)).find((m) => m && m[0].length >= m.input!.replace(BULLET, '').trim().length - 3)
  const rounds = roundsMatch ? Math.min(20, Number(roundsMatch[1])) || undefined : undefined
  const stamped = lines.map((l) => l.match(TIMESTAMP)).filter((m): m is RegExpMatchArray => !!m && m[2].trim() !== '')

  // ── Kapitel mit Zeitstempeln ──
  if (stamped.length >= 2) {
    const chapters = stamped.map((m) => ({ at: toSeconds(m[1]), title: m[2].trim() })).sort((a, b) => a.at - b.at)
    const durations = chapters.map((c, i) => (i < chapters.length - 1 ? chapters[i + 1].at - c.at : undefined))
    const known = durations.filter((d): d is number => d !== undefined && d > 0 && d <= 600)
    const fallback = known.length ? median(known) : 30
    const items: ParsedItem[] = []
    const rests: number[] = []
    chapters.forEach((c, i) => {
      const own = splitAmount(c.title)
      const secs = durations[i] ?? fallback
      if (REST.test(own.name)) return void rests.push(secs)
      if (SKIP_CHAPTER.test(own.name) || !own.name) return
      items.push(own.measure ? own : { name: own.name, measure: 'time', amount: roundTo5(secs) })
    })
    return { items, chapters: true, rounds, rest: rests.length ? roundTo5(median(rests)) : undefined }
  }

  // ── einfache Liste ──
  const items: ParsedItem[] = []
  const rests: number[] = []
  for (const line of lines) {
    if (line === roundsMatch?.input) continue
    const clean = line.replace(BULLET, '').trim()
    const item = splitAmount(clean)
    if (!item.name) continue
    if (REST.test(item.name)) {
      if (item.measure === 'time' && item.amount) rests.push(item.amount)
      continue
    }
    if (!item.measure && looksLikeText(clean)) continue
    items.push(item)
  }
  return { items, chapters: false, rounds, rest: rests.length ? median(rests) : undefined }
}

/**
 * Wiederholt sich die Liste genau (z. B. Kapitel für Runde 1, 2, 3)? Dann nur einen Durchgang
 * behalten und die Anzahl als Runden zurückgeben.
 */
export function collapseRounds(items: ParsedItem[]): { items: ParsedItem[]; rounds: number } {
  const n = items.length
  for (let len = 1; len <= n / 2; len++) {
    if (n % len !== 0) continue
    const same = items.every((it, i) => normalize(it.name) === normalize(items[i % len].name))
    if (same) return { items: items.slice(0, len), rounds: n / len }
  }
  return { items, rounds: 1 }
}

// ── Zuordnung zu vorhandenen Übungen ──

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/\(.*?\)/g, ' ')
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/\b(links|rechts|left|right|li|re|seite|side|beidseitig|each side|pro seite)\b/g, ' ')
    .replace(/[^a-z0-9]/g, '')
}

/** Englische und andere gängige Namen → IDs der mitgelieferten Übungen */
const ALIASES: Record<string, string> = {
  plank: 'unterarmstuetz', forearmplank: 'unterarmstuetz', elbowplank: 'unterarmstuetz', unterarmplank: 'unterarmstuetz', unterarmstuetz: 'unterarmstuetz', planke: 'unterarmstuetz',
  sideplank: 'seitstuetz', seitlicherstuetz: 'seitstuetz', seitlicherunterarmstuetz: 'seitstuetz', seitplank: 'seitstuetz',
  birddog: 'bird-dog', birddogs: 'bird-dog', vierfuesslerstand: 'bird-dog',
  deadbug: 'dead-bug', deadbugs: 'dead-bug',
  glutebridge: 'bruecke', glutebridges: 'bruecke', bridge: 'bruecke', hipbridge: 'bruecke', beckenheben: 'bruecke', schulterbruecke: 'bruecke', hiplift: 'bruecke', hipthrust: 'bruecke',
  superman: 'superman', supermans: 'superman', supermanhold: 'superman',
  swimmer: 'schwimmer', swimmers: 'schwimmer', swimming: 'schwimmer',
  snowangel: 'schneeengel', snowangels: 'schneeengel', reversesnowangel: 'schneeengel', reversesnowangels: 'schneeengel',
  yraise: 'y-heben', yraises: 'y-heben', ytraise: 'y-heben', proneyraise: 'y-heben',
  wallangel: 'wandengel', wallangels: 'wandengel', wallslide: 'wandengel', wallslides: 'wandengel',
  goodmorning: 'good-morning', goodmornings: 'good-morning',
  hollowhold: 'hollow-hold', hollowbody: 'hollow-hold', hollowbodyhold: 'hollow-hold',
  mountainclimber: 'bergsteiger', mountainclimbers: 'bergsteiger',
  legraise: 'beinheben', legraises: 'beinheben', lyinglegraise: 'beinheben', lyinglegraises: 'beinheben',
  reverseplank: 'rueckwaerts-stuetz',
  kneeplank: 'kniestuetz', kneelingplank: 'kniestuetz', modifiedplank: 'kniestuetz',
  bearplank: 'baerenkriechen', bearhold: 'baerenkriechen', bearcrawlhold: 'baerenkriechen', baerenstand: 'baerenkriechen',
  catcow: 'katze-kuh', catcamel: 'katze-kuh', katzekuh: 'katze-kuh', katzenbuckel: 'katze-kuh',
  openbook: 'buchoeffner', openbooks: 'buchoeffner',
  shouldercircles: 'schulterkreisen', shoulderrolls: 'schulterkreisen', shoulderroll: 'schulterkreisen',
  chintuck: 'kinn-rueckzug', chintucks: 'kinn-rueckzug', doppelkinn: 'kinn-rueckzug',
  hipcircles: 'hueftkreisen', hiprotations: 'hueftkreisen',
  threadtheneedle: 'faden-einfaedeln', threadneedle: 'faden-einfaedeln',
  rolldown: 'abrollen', spinalrolldown: 'abrollen', rollup: 'abrollen',
  armcircles: 'armkreisen',
  childspose: 'kindhaltung', childpose: 'kindhaltung', balasana: 'kindhaltung', paeckchen: 'kindhaltung',
  chestopener: 'brustdehnung', chestopenerstretch: 'brustdehnung', doorwaystretch: 'brustdehnung', cheststretch: 'brustdehnung', doorwaycheststretch: 'brustdehnung',
  hipflexorstretch: 'hueftbeuger', kneelinghipflexorstretch: 'hueftbeuger', hueftbeugerdehnung: 'hueftbeuger', lowlunge: 'hueftbeuger',
  cobra: 'kobra', cobrapose: 'kobra', cobrastretch: 'kobra',
  neckstretch: 'nackendehnung', sideneckstretch: 'nackendehnung',
  kneetochest: 'knie-zur-brust', kneestochest: 'knie-zur-brust', kneehug: 'knie-zur-brust',
  supinetwist: 'liegender-twist', lyingtwist: 'liegender-twist', spinaltwist: 'liegender-twist', supinespinaltwist: 'liegender-twist', lyingspinaltwist: 'liegender-twist',
}

export function matchExercise(name: string, exercises: Exercise[]): Exercise | undefined {
  const key = normalize(name)
  if (!key) return undefined
  const byKey = new Map(exercises.map((e) => [normalize(e.name), e]))
  const exact = byKey.get(key)
  if (exact) return exact
  const alias = ALIASES[key] ?? ALIASES[key.replace(/s$/, '')]
  if (alias) {
    const e = exercises.find((x) => x.id === alias)
    if (e) return e
  }
  // „Plank halten“ → „Plank“: längster Name, der im Text steckt
  let best: Exercise | undefined
  let bestLen = 0
  for (const [k, e] of byKey) {
    if (k.length >= 5 && key.includes(k) && k.length > bestLen) [best, bestLen] = [e, k.length]
  }
  for (const [k, id] of Object.entries(ALIASES)) {
    if (k.length >= 5 && key.includes(k) && k.length > bestLen) {
      const e = exercises.find((x) => x.id === id)
      if (e) [best, bestLen] = [e, k.length]
    }
  }
  return best
}

/** Kategorie für neue Übungen grob raten */
export function guessCategory(name: string): Category {
  const n = name.toLowerCase()
  if (/dehn|stretch|pose|yoga|entspann|relax/.test(n)) return 'dehnen'
  if (/kreis|circle|roll|mobil|rotation|twist|schwing|swing|öffn|open/.test(n)) return 'mobilisation'
  if (/rücken|ruecken|back|row|rudern|superman|schulterblatt|shoulder|nacken|neck|y-|t-|w-/.test(n)) return 'ruecken'
  return 'core'
}

/** KI-Vorlage zum Kopieren, falls ein Video keine Kapitel hat */
export const AI_PROMPT =
  'Liste mir bitte die Übungen aus diesem YouTube-Video in der richtigen Reihenfolge auf. ' +
  'Eine Übung pro Zeile im Format „Name – 45 s“ (zeitbasiert) oder „Name – 12 Wdh.“ (Wiederholungen). ' +
  'Pausen als „Pause – 15 s“, und falls es mehrere Durchgänge gibt, eine Zeile „3 Runden“. Keine weiteren Erklärungen. Video: '
