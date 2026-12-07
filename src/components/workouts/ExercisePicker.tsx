import { useMemo, useState } from 'react'
import { CATEGORIES, CATEGORY_ORDER, type Category, type Exercise } from '../../data/types'
import { formatAmount } from '../../lib/format'
import ExerciseAvatar from '../exercises/ExerciseAvatar'
import Button from '../ui/Button'
import Chip from '../ui/Chip'
import { CheckIcon, InfoIcon, SearchIcon } from '../icons'
import VideoClip from '../exercises/VideoClip'

type Props = { exercises: Exercise[]; onAdd: (ids: string[]) => void }

/** Übungen auswählen (mehrere auf einmal), Reihenfolge = Reihenfolge des Antippens. */
export default function ExercisePicker({ exercises, onAdd }: Props) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Category | null>(null)
  const [picked, setPicked] = useState<string[]>([])
  const [info, setInfo] = useState<string | null>(null)

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return exercises.filter((e) => (!filter || e.category === filter) && (!q || e.name.toLowerCase().includes(q)))
  }, [exercises, query, filter])

  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))

  return (
    <div>
      <div className="relative mb-3">
        <SearchIcon className="pointer-events-none absolute top-3 left-4 text-bark" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Übung suchen …"
          className="h-12 w-full rounded-full bg-white pr-4 pl-12 ring-2 ring-sand outline-none focus:ring-forest"
        />
      </div>
      <div className="-mx-5 mb-4 flex gap-2 no-scrollbar overflow-x-auto px-5 py-1">
        <Chip selected={filter === null} onClick={() => setFilter(null)}>Alle</Chip>
        {CATEGORY_ORDER.map((c) => (
          <Chip key={c} tone={CATEGORIES[c].tone} selected={filter === c} onClick={() => setFilter(filter === c ? null : c)} className="shrink-0">
            {CATEGORIES[c].label}
          </Chip>
        ))}
      </div>

      <div className="grid gap-2 pb-20">
        {visible.map((e) => {
          const n = picked.indexOf(e.id)
          return (
            <div
              key={e.id}
              className={`rounded-2xl ${n >= 0 ? 'bg-forest-soft ring-2 ring-forest' : 'bg-white'}`}
            >
              <div className="flex items-center gap-1 pr-2">
                <button onClick={() => toggle(e.id)} className="flex min-w-0 flex-1 items-center gap-3 p-2 text-left press-soft">
                  <ExerciseAvatar exercise={e} size={44} />
                  <div className="min-w-0 flex-1">
                    <p className="leading-snug font-extrabold break-words text-ink">{e.name}</p>
                    <p className="text-xs text-bark">{CATEGORIES[e.category].label} · {formatAmount(e)}</p>
                  </div>
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-black ${
                      n >= 0 ? 'bg-forest text-white' : 'ring-2 ring-sand'
                    }`}
                  >
                    {n >= 0 ? n + 1 : ''}
                  </span>
                </button>
                {(e.instructions || e.video) && (
                  <button
                    onClick={() => setInfo(info === e.id ? null : e.id)}
                    aria-label={`Anleitung ${e.name}`}
                    aria-expanded={info === e.id}
                    className={`press flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${info === e.id ? 'bg-forest text-white' : 'text-bark'}`}
                  >
                    <InfoIcon size={20} />
                  </button>
                )}
              </div>
              {info === e.id && (
                <div className="px-3 pb-3">
                  {e.instructions && <p className="text-sm leading-relaxed text-bark-dark">{e.instructions}</p>}
                  {e.video && <VideoClip video={e.video} className="mt-3" />}
                </div>
              )}
            </div>
          )
        })}
        {visible.length === 0 && <p className="py-6 text-center text-bark">Keine Übung gefunden.</p>}
      </div>

      <div className="sticky bottom-0 -mx-5 bg-gradient-to-t from-cream from-60% to-transparent px-5 pt-6">
        <Button fullWidth size="lg" icon={<CheckIcon />} disabled={picked.length === 0} onClick={() => onAdd(picked)}>
          {picked.length === 0 ? 'Übungen antippen' : `${picked.length} hinzufügen`}
        </Button>
      </div>
    </div>
  )
}
