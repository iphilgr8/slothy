import type { Workout } from './types'

const items = (ids: string[]) => ids.map((exerciseId, i) => ({ uid: `${exerciseId}-${i}`, exerciseId }))

/** Aus dem YouTube-Video „Best Pilates Core & Total Body Workout“ (Yoga Dose), Reihenfolge wie im Video */
export const PILATES_WORKOUT: Workout = {
  id: 'w-pilates',
  name: 'Pilates Core & Ganzkörper',
  rest: 10,
  rounds: 1,
  items: items([
    'pilates-becken-kippen', 'pilates-hundred', 'pilates-roll-up', 'pilates-beinkreise', 'pilates-beinkreise',
    'pilates-ball-rollen', 'pilates-wirbel-drehung', 'pilates-einbein-strecken', 'bruecke',
    'pilates-seit-beinheben', 'pilates-seit-beinkick', 'pilates-unteres-bein',
    'pilates-seit-beinheben', 'pilates-seit-beinkick', 'pilates-unteres-bein',
    'pilates-schwan',
  ]),
}

/** Startpläne, damit die Liste nicht leer ist. Werden beim ersten Öffnen übernommen und sind danach frei änderbar. */
export const DEFAULT_WORKOUTS: Workout[] = [
  {
    id: 'w-morgen',
    name: 'Guten Morgen, Rücken',
    rest: 10,
    rounds: 1,
    items: items(['katze-kuh', 'schulterkreisen', 'buchoeffner', 'kinn-rueckzug', 'brustdehnung', 'kindhaltung']),
  },
  {
    id: 'w-zirkel',
    name: 'Haltungs-Zirkel',
    rest: 15,
    rounds: 3,
    items: items(['superman', 'bird-dog', 'unterarmstuetz', 'wandengel', 'bruecke']),
  },
  {
    id: 'w-buero',
    name: 'Büro-Pause',
    rest: 5,
    rounds: 1,
    items: items(['nackendehnung', 'kinn-rueckzug', 'schulterkreisen', 'armkreisen', 'hueftkreisen']),
  },
  PILATES_WORKOUT,
]
