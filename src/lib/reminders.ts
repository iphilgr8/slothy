import type { Goal } from '../store/goal'
import type { Session } from '../store/history'
import { dayKey } from './level'

/**
 * Erinnerungen ans Trainingsziel – ganz ohne Server:
 * - Die App legt Ziel + Trainingstage im Cache ab, den der Service Worker lesen kann (public/reminder-sw.js).
 * - Android weckt den Service Worker der installierten App ab und zu auf („Periodic Background Sync“).
 *   Wann genau, entscheidet Chrome (meist ein- bis zweimal am Tag) – darum kann es sich verspäten.
 * - Ist die App gerade offen, prüfen wir pünktlich zur Uhrzeit.
 * Wer es auf die Minute genau will, trägt das Ziel zusätzlich in den Kalender ein (lib/goal.ts → calendarLink).
 */
const CACHE = 'slothy-reminder'
const KEY = '/__slothy-reminder.json'
const TAG = 'slothy-reminder'

export type NotifyState = 'granted' | 'denied' | 'default' | 'unsupported'

export const notifyState = (): NotifyState =>
  'Notification' in window && 'serviceWorker' in navigator ? (Notification.permission as NotifyState) : 'unsupported'

export async function askNotifyPermission(): Promise<NotifyState> {
  if (notifyState() === 'unsupported') return 'unsupported'
  return (await Notification.requestPermission()) as NotifyState
}

type PeriodicSync = {
  register: (tag: string, o: { minInterval: number }) => Promise<void>
  unregister: (tag: string) => Promise<void>
}
const periodicSync = (reg: ServiceWorkerRegistration) => (reg as ServiceWorkerRegistration & { periodicSync?: PeriodicSync }).periodicSync

async function readState(): Promise<{ notified?: string | null } | null> {
  const res = await (await caches.open(CACHE)).match(KEY)
  return res ? res.json() : null
}

/** Stand für den Service Worker ablegen und den regelmäßigen Check an- oder abmelden */
export async function syncReminder(goal: Goal | null, workoutName: string | undefined, sessions: Session[]) {
  if (!('caches' in window) || !('serviceWorker' in navigator)) return
  const enabled = !!goal && !!workoutName && goal.remind && notifyState() === 'granted'
  const old = await readState().catch(() => null)
  const trainedDays = [...new Set(sessions.slice(-30).map((s) => dayKey(new Date(s.finishedAt))))]
  const state = {
    enabled,
    name: workoutName ?? '',
    days: goal?.days ?? [],
    time: goal?.time ?? '18:00',
    trainedDays,
    notified: old?.notified ?? null,
  }
  await (await caches.open(CACHE)).put(KEY, new Response(JSON.stringify(state), { headers: { 'content-type': 'application/json' } }))

  const reg = await navigator.serviceWorker.getRegistration()
  const ps = reg && periodicSync(reg)
  if (!ps) return
  try {
    if (enabled) {
      const perm = await navigator.permissions.query({ name: 'periodic-background-sync' as PermissionName }).catch(() => null)
      if (!perm || perm.state === 'granted') await ps.register(TAG, { minInterval: 60 * 60 * 1000 })
    } else await ps.unregister(TAG)
  } catch {
    /* nur in der installierten App verfügbar */
  }
}

/** Service Worker bitten, jetzt zu prüfen (z. B. wenn die App zur Ziel-Uhrzeit offen ist) */
export async function checkReminderNow() {
  const reg = await navigator.serviceWorker?.getRegistration()
  reg?.active?.postMessage({ type: 'slothy-check-reminder' })
}

/** Unterstützt dieses Gerät Erinnerungen bei geschlossener App? (nur installierte App in Chrome/Android) */
export async function backgroundRemindersAvailable() {
  const reg = await navigator.serviceWorker?.getRegistration()
  return !!(reg && periodicSync(reg))
}
