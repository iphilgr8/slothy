import type { ExerciseVideo } from '../data/types'

const ID = /^[\w-]{11}$/

/** „1:30“, „90“, „1m30s“ → Sekunden */
export function parseTime(value: string | null | undefined): number | undefined {
  if (!value) return undefined
  const v = value.trim()
  if (/^\d+$/.test(v)) return Number(v)
  const clock = v.match(/^(?:(\d+):)?(\d{1,2}):(\d{1,2})$/)
  if (clock) return Number(clock[1] ?? 0) * 3600 + Number(clock[2]) * 60 + Number(clock[3])
  const units = v.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/)
  if (units && v) return Number(units[1] ?? 0) * 3600 + Number(units[2] ?? 0) * 60 + Number(units[3] ?? 0)
  return undefined
}

/** Sekunden → „1:30“ */
export function formatTime(sec = 0): string {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

/**
 * Sucht in einem Text (z. B. dem, was die YouTube-App beim Teilen schickt) einen YouTube-Link
 * und liest Video-ID und Startzeit aus. Kennt youtu.be, watch?v=, shorts/, embed/, live/.
 */
export function parseYouTube(text: string | null | undefined): ExerciseVideo | null {
  if (!text) return null
  const candidates = text.match(/https?:\/\/\S+|(?:www\.|m\.)?(?:youtube\.com|youtu\.be)\/\S+/gi) ?? []
  for (const raw of candidates) {
    let url: URL
    try {
      url = new URL(raw.startsWith('http') ? raw : `https://${raw}`)
    } catch {
      continue
    }
    const host = url.hostname.replace(/^(www|m|music)\./, '')
    let id: string | null = null
    if (host === 'youtu.be') id = url.pathname.split('/')[1] ?? null
    else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      const parts = url.pathname.split('/').filter(Boolean)
      if (parts[0] === 'watch') id = url.searchParams.get('v')
      else if (['shorts', 'embed', 'live', 'v'].includes(parts[0])) id = parts[1] ?? null
    }
    if (!id || !ID.test(id)) continue
    const start = parseTime(url.searchParams.get('t') ?? url.searchParams.get('start') ?? url.hash.match(/t=([^&]+)/)?.[1])
    return { id, ...(start ? { start } : {}) }
  }
  return null
}

export const thumbnailUrl = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`

export const watchUrl = (v: ExerciseVideo) => `https://www.youtube.com/watch?v=${v.id}${v.start ? `&t=${v.start}s` : ''}`

export const embedUrl = (v: ExerciseVideo) =>
  `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&playsinline=1&rel=0&modestbranding=1${v.start ? `&start=${v.start}` : ''}${v.end ? `&end=${v.end}` : ''}`
