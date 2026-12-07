import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Category, Exercise, Measure, Workout } from '../../data/types'
import { CATEGORIES, CATEGORY_ORDER } from '../../data/types'
import { useExercises, useExerciseStore } from '../../store/exercises'
import { useWorkoutStore } from '../../store/workouts'
import { AI_PROMPT, collapseRounds, guessCategory, matchExercise, normalize, parseList } from '../../lib/importList'
import { formatDuration, makeId } from '../../lib/format'
import { AiError, findYouTubeUrl, readVideoWithGemini } from '../../lib/gemini'
import { useSettingsStore } from '../../store/settings'
import { parseYouTube } from '../../lib/youtube'
import Segmented from '../ui/Segmented'
import { haptic } from '../../lib/motion'
import Sheet from '../ui/Sheet'
import Button from '../ui/Button'
import Chip from '../ui/Chip'
import IconButton from '../ui/IconButton'
import Stepper from '../ui/Stepper'
import TextArea from '../ui/TextArea'
import TextField from '../ui/TextField'
import ExerciseAvatar from '../exercises/ExerciseAvatar'
import { CheckIcon, ClockIcon, CloseIcon, ListIcon, PasteIcon, RepeatIcon, SparkleIcon } from '../icons'

type Row = { key: string; name: string; measure?: Measure; amount?: number; category: Category; instructions?: string; start?: number; end?: number }

type Props = {
  open: boolean
  onClose: () => void
  /** z. B. Text, der über „Teilen“ aus der YouTube-App kam */
  shared?: string
}

type Mode = 'ai' | 'list'

/** Training aus einer eingefügten Liste anlegen (z. B. Kapitel einer YouTube-Beschreibung). */
export default function ImportSheet({ open, onClose, shared }: Props) {
  const navigate = useNavigate()
  const exercises = useExercises()
  const saveExercise = useExerciseStore((s) => s.save)
  const saveWorkout = useWorkoutStore((s) => s.save)

  const [text, setText] = useState('')
  const [rows, setRows] = useState<Row[] | null>(null)
  const [name, setName] = useState('')
  const [rest, setRest] = useState(15)
  const [rounds, setRounds] = useState(1)
  const [hint, setHint] = useState('')
  /** Video, aus dem die KI gelesen hat (für die Video-Stelle je Übung) */
  const [videoId, setVideoId] = useState<string | null>(null)
  const [mode, setMode] = useState<Mode>('ai')
  const [link, setLink] = useState('')
  const [busy, setBusy] = useState(false)
  const abort = useRef<AbortController | null>(null)
  const geminiKey = useSettingsStore((s) => s.geminiKey)
  const setGeminiKey = useSettingsStore((s) => s.setGeminiKey)
  const [keyInput, setKeyInput] = useState('')
  const [editKey, setEditKey] = useState(false)

  // geteilter Text: YouTube-Link → KI, sonst als Liste
  useEffect(() => {
    if (!open || !shared) return
    const url = findYouTubeUrl(shared)
    if (url) {
      setMode('ai')
      setLink(url)
    } else {
      setMode('list')
      setText(shared)
    }
  }, [open, shared])

  const reset = () => {
    abort.current?.abort()
    setBusy(false)
    setLink('')
    setText('')
    setRows(null)
    setName('')
    setHint('')
  }
  const close = () => {
    onClose()
    setTimeout(reset, 300)
  }

  const paste = async (into: 'text' | 'link' = 'text') => {
    try {
      const t = await navigator.clipboard.readText()
      if (t) into === 'link' ? setLink(findYouTubeUrl(t) ?? t.trim()) : setText(t)
    } catch {
      setHint('Einfügen ging nicht automatisch – lange ins Feld tippen und „Einfügen“ wählen.')
    }
  }
  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(AI_PROMPT)
      setHint('Vorlage kopiert! In der KI-App einfügen, Video-Link dahinter setzen, Antwort hierher kopieren.')
    } catch {
      setHint(AI_PROMPT)
    }
  }

  const analyse = () => {
    setVideoId(null)
    const parsed = parseList(text)
    const { items, rounds: repeated } = collapseRounds(parsed.items)
    if (items.length === 0) {
      setHint('Ich habe keine Übungen gefunden. Eine Übung pro Zeile, z. B. „0:45 Plank“ oder „Plank – 45 s“.')
      return
    }
    setHint('')
    setRows(items.map((it, i) => ({ key: `${i}`, ...it, category: guessCategory(it.name) })))
    setRounds(parsed.rounds ?? repeated)
    setRest(parsed.rest ?? 15)
    setName((n) => n || 'Video-Training')
  }

  const readWithAi = async () => {
    const url = findYouTubeUrl(link)
    if (!url) return setHint('Das sieht nicht nach einem YouTube-Link aus. Beispiel: https://youtu.be/…')
    if (!geminiKey) return setHint('Trag zuerst deinen Gemini-Schlüssel ein (siehe unten).')
    setHint('')
    setBusy(true)
    abort.current = new AbortController()
    try {
      const result = await readVideoWithGemini(url, geminiKey, abort.current.signal)
      setVideoId(parseYouTube(url)?.id ?? null)
      setRows(result.exercises.map((e, i) => ({ key: `${i}`, ...e, category: guessCategory(e.name) })))
      setRounds(result.rounds)
      setRest(result.rest)
      setName(result.title)
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setHint(e instanceof AiError ? e.message : 'Da ist etwas schiefgegangen. Probier es noch einmal.')
    } finally {
      setBusy(false)
    }
  }

  const keyForm = (
    <div className="rounded-3xl bg-white p-4 text-sm text-bark shadow-soft">
      <p className="font-extrabold text-ink">Dein Gemini-Schlüssel</p>
      <p className="mt-1">
        Die KI von Google schaut sich das Video an. Dafür brauchst du einen eigenen, kostenlosen Schlüssel. Er bleibt nur auf diesem Handy, Kosten entstehen nur bei dir (das Gratis-Kontingent reicht meist).
      </p>
      <ol className="mt-2 list-decimal space-y-0.5 pl-5">
        <li>
          <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" className="font-bold text-forest underline underline-offset-2">
            Google AI Studio öffnen
          </a>{' '}
          und mit Google anmelden
        </li>
        <li>„API-Schlüssel erstellen“ (Create API key) tippen</li>
        <li>Schlüssel kopieren und hier einfügen</li>
      </ol>
      <div className="mt-3 flex gap-2">
        <input
          type="password"
          value={keyInput}
          onChange={(e) => setKeyInput(e.target.value)}
          placeholder="AIza…"
          aria-label="Gemini-Schlüssel"
          autoComplete="off"
          className="h-11 min-w-0 flex-1 rounded-2xl bg-cream px-4 text-ink ring-2 ring-sand outline-none focus:ring-forest"
        />
        <Button
          type="button"
          size="sm"
          className="h-11!"
          disabled={!keyInput.trim()}
          onClick={() => {
            setGeminiKey(keyInput)
            setKeyInput('')
            setEditKey(false)
            setHint('')
          }}
        >
          Speichern
        </Button>
      </div>
    </div>
  )

  const matches = useMemo(() => (rows ?? []).map((r) => matchExercise(r.name, exercises)), [rows, exercises])
  const newCount = new Set(rows?.filter((_, i) => !matches[i]).map((r) => normalize(r.name))).size
  const update = (key: string, patch: Partial<Row>) => setRows((list) => list!.map((r) => (r.key === key ? { ...r, ...patch } : r)))

  const create = () => {
    if (!rows?.length) return
    haptic(15)
    const created = new Map<string, Exercise>()
    const items = rows
      .filter((r) => r.name.trim())
      .map((r, i) => {
        const found = matches[i]
        let ex = found ?? created.get(normalize(r.name))
        if (!ex) {
          const measure = r.measure ?? 'time'
          ex = {
            id: makeId('ex'),
            name: r.name.trim(),
            category: r.category,
            measure,
            duration: measure === 'time' ? (r.amount ?? 30) : 30,
            reps: measure === 'reps' ? (r.amount ?? 10) : undefined,
            instructions: r.instructions ?? '',
            ...(videoId ? { video: { id: videoId, ...(r.start !== undefined ? { start: r.start } : {}), ...(r.end ? { end: r.end } : {}) } } : {}),
            custom: true,
          }
          created.set(normalize(r.name), ex)
          saveExercise(ex)
        }
        // Menge nur übernehmen, wenn sie zur Art der Übung passt
        const fits = r.amount && (ex.measure ?? 'time') === (r.measure ?? 'time')
        return { uid: makeId('i'), exerciseId: ex.id, ...(fits ? { amount: r.amount } : {}) }
      })
    const workout: Workout = { id: makeId('w'), name: name.trim() || 'Video-Training', items, rest, rounds }
    saveWorkout(workout)
    close()
    navigate(`/trainings/${workout.id}`)
  }

  return (
    <Sheet open={open} onClose={close} title="Training aus Video">
      {!rows ? (
        <div className="space-y-4">
          <Segmented
            label="Art des Imports"
            value={mode}
            onChange={(m) => {
              setMode(m)
              setHint('')
            }}
            options={[
              { value: 'ai', label: 'Video-Link', icon: <SparkleIcon size={20} /> },
              { value: 'list', label: 'Liste', icon: <ListIcon size={20} /> },
            ]}
          />

          {mode === 'ai' ? (
            <>
              <p className="text-sm leading-relaxed text-bark">
                Link zu einem öffentlichen YouTube-Video einfügen – die KI erkennt Übungen, Dauer und Reihenfolge. Tipp: In der YouTube-App auf „Teilen“ → Slothy tippen.
              </p>
              <TextField label="YouTube-Link" type="url" inputMode="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://youtu.be/…" />
              <div className="flex gap-3">
                <Button type="button" variant="secondary" fullWidth icon={<PasteIcon size={20} />} onClick={() => paste('link')}>
                  Einfügen
                </Button>
                <Button type="button" fullWidth disabled={!link.trim() || busy || !geminiKey} icon={<SparkleIcon size={20} />} onClick={readWithAi}>
                  {busy ? 'Schaut …' : 'Auslesen'}
                </Button>
              </div>
              {busy && (
                <p className="animate-pulse rounded-2xl bg-forest-soft p-3 text-center text-sm font-bold text-forest-dark">
                  Slothy schaut sich das Video an … das kann bis zu einer Minute dauern.
                </p>
              )}
              {hint && <p className="rounded-2xl bg-sunny-soft p-3 text-sm text-bark-dark">{hint}</p>}
              {!geminiKey || editKey ? (
                keyForm
              ) : (
                <p className="text-center text-xs text-bark">
                  Gemini-Schlüssel gespeichert ·{' '}
                  <button type="button" className="font-bold underline underline-offset-2" onClick={() => setEditKey(true)}>
                    ändern
                  </button>{' '}
                  ·{' '}
                  <button type="button" className="font-bold underline underline-offset-2" onClick={() => setGeminiKey('')}>
                    entfernen
                  </button>
                </p>
              )}
            </>
          ) : (
            <>
              <p className="text-sm leading-relaxed text-bark">
                Ohne KI: Kopiere die <b>Kapitel</b> aus der YouTube-Beschreibung (z. B. „0:45 Plank“) oder eine Liste wie „Plank – 45 s“, „12x Kniebeugen“, „3 Runden“.
              </p>
              <TextArea
                label="Liste"
                rows={8}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={'0:00 Intro\n0:30 Katze-Kuh\n1:15 Bird Dog\n2:00 Pause\n2:15 Plank'}
              />
              <div className="flex gap-3">
                <Button type="button" variant="secondary" fullWidth icon={<PasteIcon size={20} />} onClick={() => paste('text')}>
                  Einfügen
                </Button>
                <Button type="button" fullWidth disabled={!text.trim()} onClick={analyse}>
                  Erkennen
                </Button>
              </div>
              {hint && <p className="rounded-2xl bg-sunny-soft p-3 text-sm text-bark-dark">{hint}</p>}
              <div className="rounded-3xl bg-white p-4 text-sm text-bark shadow-soft">
                <p className="font-extrabold text-ink">Video ohne Kapitel?</p>
                <p className="mt-1">Lass dir die Liste von einer KI-App (z. B. Claude oder Gemini) schreiben: Vorlage kopieren, Video-Link anhängen, Antwort hier einfügen.</p>
                <Button type="button" variant="ghost" size="sm" className="mt-2 -ml-3" onClick={copyPrompt}>
                  Vorlage kopieren
                </Button>
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <TextField label="Name des Trainings" value={name} onChange={(e) => setName(e.target.value)} />
          <p className="text-sm text-bark">
            {rows.length} Übungen erkannt{newCount > 0 ? `, davon ${newCount} neu` : ', alle schon in deiner Bibliothek'}. Namen kannst du hier noch anpassen.
          </p>
          <ul className="space-y-2">
            {rows.map((r, i) => {
              const ex = matches[i]
              const measure = r.measure ?? ex?.measure ?? 'time'
              return (
                <li key={r.key} className="rounded-3xl bg-white p-3 shadow-soft">
                  <div className="flex items-center gap-3">
                    <ExerciseAvatar exercise={ex ?? { name: r.name, category: r.category }} size={44} />
                    <input
                      value={r.name}
                      onChange={(e) => update(r.key, { name: e.target.value })}
                      aria-label={`Name Übung ${i + 1}`}
                      className="min-w-0 flex-1 rounded-xl bg-transparent px-1 py-1 font-extrabold text-ink outline-none focus:bg-cream"
                    />
                    <IconButton label="Entfernen" icon={<CloseIcon size={18} />} className="h-9! w-9!" onClick={() => setRows(rows.filter((x) => x.key !== r.key))} />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2 pl-14 text-xs font-bold text-bark">
                    {ex ? (
                      <span className="flex items-center gap-1 text-forest"><CheckIcon size={16} /> {normalize(ex.name) === normalize(r.name) ? 'schon vorhanden' : `= ${ex.name}`}</span>
                    ) : (
                      CATEGORY_ORDER.map((c) => (
                        <Chip key={c} tone={CATEGORIES[c].tone} selected={r.category === c} className="h-7! px-2.5! text-xs!" onClick={() => update(r.key, { category: c })}>
                          {CATEGORIES[c].label}
                        </Chip>
                      ))
                    )}
                    {r.amount && (
                      <span className="ml-auto flex items-center gap-1">
                        {measure === 'reps' ? <RepeatIcon size={18} /> : <ClockIcon size={18} />}
                        {measure === 'reps' ? `${r.amount} Wdh.` : formatDuration(r.amount)}
                      </span>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
          <Stepper label="Pause" value={rest} onChange={setRest} min={0} max={180} step={5} unit="s" />
          <Stepper label="Runden" value={rounds} onChange={setRounds} min={1} max={10} />
          <div className="flex gap-3 pt-1">
            <Button type="button" variant="secondary" fullWidth onClick={() => setRows(null)}>
              Zurück
            </Button>
            <Button type="button" fullWidth disabled={rows.length === 0} icon={<CheckIcon size={20} />} onClick={create}>
              Anlegen
            </Button>
          </div>
        </div>
      )}
    </Sheet>
  )
}
