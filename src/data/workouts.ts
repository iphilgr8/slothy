import type { Workout } from './types'

const items = (ids: string[]) => ids.map((exerciseId, i) => ({ uid: `${exerciseId}-${i}`, exerciseId }))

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
]
