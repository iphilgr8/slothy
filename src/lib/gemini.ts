import type { Measure } from '../data/types'

/**
 * Liest Übungen aus einem öffentlichen YouTube-Video mit Google Gemini.
 * Der Aufruf geht direkt vom Handy zu Google – mit dem eigenen Schlüssel des Nutzers.
 */

export type AiExercise = { name: string; measure: Measure; amount: number; instructions?: string; start?: number; end?: number }
export type AiWorkout = { title: string; rounds: number; rest: number; exercises: AiExercise[] }

const MODELS = ['gemini-3.8-flash', 'gemini-flash-latest']

const PROMPT = `Du bekommst ein YouTube-Trainingsvideo. Schreibe die Übungen in der Reihenfolge auf, in der sie im Video gemacht werden.
Regeln:
- Nur echte Übungen, keine Intro, Outro, Erklärungen oder Pausen als Übung.
- Wird eine Übung pro Seite gemacht, schreibe sie zweimal mit „(links)“ und „(rechts)“.
- Gibt es mehrere gleiche Durchgänge, schreibe nur einen Durchgang und setze "rounds" auf die Anzahl.
- "measure": "time" mit "amount" in Sekunden, wenn nach Zeit trainiert wird; sonst "reps" mit der Anzahl Wiederholungen.
- "rest": typische Pause zwischen den Übungen in Sekunden (0, wenn keine).
- "name": gängiger deutscher Name, wenn es einen gibt (z. B. „Unterarmstütz“ statt „Plank“ nur wenn üblich), sonst der Name aus dem Video. Kurz halten.
- "instructions": 2–3 kurze Sätze auf Deutsch, wie die Übung geht.
- "start" und "end": Sekunden im Video, in denen genau diese Übung gezeigt wird (Beginn und Ende des Abschnitts).
- "title": kurzer deutscher Name für das Training.`

const SCHEMA = {
  type: 'OBJECT',
  properties: {
    title: { type: 'STRING' },
    rounds: { type: 'INTEGER' },
    rest: { type: 'INTEGER' },
    exercises: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          name: { type: 'STRING' },
          measure: { type: 'STRING', enum: ['time', 'reps'] },
          amount: { type: 'INTEGER' },
          instructions: { type: 'STRING' },
          start: { type: 'INTEGER' },
          end: { type: 'INTEGER' },
        },
        required: ['name', 'measure', 'amount'],
      },
    },
  },
  required: ['title', 'rounds', 'rest', 'exercises'],
}

export class AiError extends Error {}

export async function readVideoWithGemini(videoUrl: string, apiKey: string, signal?: AbortSignal): Promise<AiWorkout> {
  let lastError = ''
  for (const model of MODELS) {
    let res: Response
    try {
      res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        signal,
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify({
          contents: [{ parts: [{ text: PROMPT }, { file_data: { file_uri: videoUrl } }] }],
          generationConfig: { responseMimeType: 'application/json', responseSchema: SCHEMA, temperature: 0.2 },
        }),
      })
    } catch (e) {
      if ((e as Error).name === 'AbortError') throw e
      throw new AiError('Keine Verbindung zu Google. Bist du online?')
    }
    if (res.status === 404) {
      lastError = `Modell ${model} nicht gefunden`
      continue
    }
    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as { error?: { message?: string; status?: string } } | null
      const msg = body?.error?.message ?? ''
      if (res.status === 400 && /api key/i.test(msg)) throw new AiError('Der Schlüssel stimmt nicht. Prüfe ihn bitte.')
      if (res.status === 403) throw new AiError('Der Schlüssel darf das nicht (403). Erstelle in Google AI Studio einen neuen.')
      if (res.status === 429) throw new AiError('Gratis-Kontingent für heute aufgebraucht. Morgen klappt es wieder.')
      if (/private|unlisted|not.*(available|accessible)/i.test(msg)) throw new AiError('Das Video ist nicht öffentlich – nur öffentliche Videos gehen.')
      throw new AiError(`Google meldet einen Fehler (${res.status}). ${msg}`.trim())
    }
    const data = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] }
    const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? ''
    try {
      return sanitize(JSON.parse(text))
    } catch {
      throw new AiError('Die Antwort der KI war unvollständig. Probier es noch einmal.')
    }
  }
  throw new AiError(`Kein passendes Gemini-Modell gefunden (${lastError}).`)
}

function sanitize(raw: unknown): AiWorkout {
  const o = (raw ?? {}) as Partial<AiWorkout>
  const exercises = (Array.isArray(o.exercises) ? o.exercises : [])
    .filter((e) => e && typeof e.name === 'string' && e.name.trim())
    .map((e) => {
      const measure: Measure = e.measure === 'reps' ? 'reps' : 'time'
      const amount = Math.round(Number(e.amount) || 0)
      return {
        name: e.name.trim().slice(0, 60),
        measure,
        amount: measure === 'time' ? Math.min(600, Math.max(5, Math.round(amount / 5) * 5 || 30)) : Math.min(100, Math.max(1, amount || 10)),
        instructions: typeof e.instructions === 'string' ? e.instructions.trim().slice(0, 400) : undefined,
        start: Number.isFinite(Number(e.start)) && Number(e.start) >= 0 ? Math.round(Number(e.start)) : undefined,
        end: Number(e.end) > Number(e.start ?? 0) ? Math.round(Number(e.end)) : undefined,
      }
    })
  if (!exercises.length) throw new AiError('Die KI hat in dem Video keine Übungen gefunden.')
  return {
    title: typeof o.title === 'string' && o.title.trim() ? o.title.trim().slice(0, 60) : 'Video-Training',
    rounds: Math.min(10, Math.max(1, Math.round(Number(o.rounds) || 1))),
    rest: Math.min(180, Math.max(0, Math.round((Number(o.rest) || 0) / 5) * 5)),
    exercises,
  }
}

/** Kurz prüfen, ob ein Text einen YouTube-Link enthält, und ihn zurückgeben */
export function findYouTubeUrl(text: string | null | undefined): string | null {
  const m = text?.match(/https?:\/\/(?:www\.|m\.|music\.)?(?:youtube\.com\/(?:watch\?[^\s]*v=|shorts\/|live\/)|youtu\.be\/)[\w-]{11}/i)
  if (!m) return null
  const id = m[0].match(/(?:v=|shorts\/|live\/|youtu\.be\/)([\w-]{11})/)![1]
  return `https://www.youtube.com/watch?v=${id}`
}
