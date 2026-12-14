/*
 * Slothy-Erinnerungen im Service Worker (wird in den von vite-plugin-pwa erzeugten sw.js eingebunden).
 * Die App legt den aktuellen Stand (Ziel, Trainingstage) im Cache ab. Android weckt den
 * Service Worker über „Periodic Background Sync“ ab und zu kurz auf – dann prüfen wir,
 * ob heute ein Trainingstag ist, die Uhrzeit vorbei ist und noch nicht trainiert wurde.
 */
const REMINDER_CACHE = 'slothy-reminder'
const REMINDER_KEY = '/__slothy-reminder.json'

const pad2 = (n) => String(n).padStart(2, '0')
const localDayKey = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`

async function loadReminder() {
  const cache = await caches.open(REMINDER_CACHE)
  const res = await cache.match(REMINDER_KEY)
  return res ? res.json() : null
}

async function saveReminder(state) {
  const cache = await caches.open(REMINDER_CACHE)
  await cache.put(REMINDER_KEY, new Response(JSON.stringify(state), { headers: { 'content-type': 'application/json' } }))
}

async function checkReminder() {
  const s = await loadReminder()
  if (!s || !s.enabled) return
  const now = new Date()
  const key = localDayKey(now)
  const wd = (now.getDay() + 6) % 7
  if (!s.days.includes(wd) || s.trainedDays.includes(key) || s.notified === key) return
  const [h, m] = s.time.split(':').map(Number)
  const minutes = now.getHours() * 60 + now.getMinutes()
  // erst ab der Uhrzeit, und nicht mehr mitten in der Nacht
  if (minutes < h * 60 + m || now.getHours() >= 22) return
  await self.registration.showNotification('Slothy wartet auf dich', {
    body: `Zeit für „${s.name}“ – dein Rücken sagt danke!`,
    icon: '/icon-192.png',
    tag: 'slothy-reminder',
    data: { url: '/' },
  })
  s.notified = key
  await saveReminder(s)
}

self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'slothy-reminder') event.waitUntil(checkReminder())
})

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'slothy-check-reminder') event.waitUntil(checkReminder())
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = (event.notification.data && event.notification.data.url) || '/'
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) if ('focus' in c) return c.focus()
      return self.clients.openWindow(url)
    }),
  )
})
