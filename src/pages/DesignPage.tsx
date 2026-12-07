import { useState, type ReactNode } from 'react'
import Button from '../components/ui/Button'
import IconButton from '../components/ui/IconButton'
import Card from '../components/ui/Card'
import Chip from '../components/ui/Chip'
import TextField from '../components/ui/TextField'
import Stepper from '../components/ui/Stepper'
import Switch from '../components/ui/Switch'
import ProgressBar from '../components/ui/ProgressBar'
import PageHeader from '../components/ui/PageHeader'
import Slothy, { SLOTHY_LEVELS } from '../components/Slothy'
import ExerciseIcon from '../components/ExerciseIcon'
import { DEFAULT_EXERCISES } from '../data/exercises'
import {
  CheckIcon, ClockIcon, EditIcon, FlameIcon, PauseIcon, PlayIcon, PlusIcon, SearchIcon, SkipIcon, TrashIcon,
} from '../components/icons'

const colors = [
  ['forest', 'bg-forest', 'Waldgrün'],
  ['forest-soft', 'bg-forest-soft', 'Grün hell'],
  ['cream', 'bg-cream', 'Creme'],
  ['sand', 'bg-sand', 'Sand'],
  ['bark', 'bg-bark', 'Braun'],
  ['bark-dark', 'bg-bark-dark', 'Dunkelbraun'],
  ['coral', 'bg-coral', 'Akzent'],
  ['sunny', 'bg-sunny', 'Sonnengelb'],
  ['sky', 'bg-sky', 'Himmelblau'],
]

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-10">
      <h2 className="mb-3 text-xs font-extrabold tracking-widest text-bark uppercase">{title}</h2>
      {children}
    </section>
  )
}

export default function DesignPage() {
  const [duration, setDuration] = useState(45)
  const [rounds, setRounds] = useState(3)
  const [switchOn, setSwitchOn] = useState(true)
  const [filter, setFilter] = useState('Rücken')
  const [level, setLevel] = useState(3)

  return (
    <div>
      <PageHeader title="Design-System" subtitle="Alle Bausteine von Slothy auf einen Blick." />

      <Section title="Slothy">
        <Card tone="sand" className="flex flex-col items-center">
          <Slothy level={level} size={180} />
          <p className="mt-2 font-extrabold text-ink">
            Level {level}: {SLOTHY_LEVELS[level - 1].name}
          </p>
          <div className="mt-3 flex gap-2">
            {SLOTHY_LEVELS.map((l) => (
              <button
                key={l.level}
                onClick={() => setLevel(l.level)}
                className={`h-9 w-9 rounded-full font-extrabold transition ${
                  level === l.level ? 'bg-forest text-white' : 'bg-white text-bark-dark'
                }`}
              >
                {l.level}
              </button>
            ))}
          </div>
        </Card>
      </Section>

      <Section title="Übungs-Icons">
        <div className="grid grid-cols-4 gap-3">
          {DEFAULT_EXERCISES.map((e) => (
            <div key={e.id} className="text-center">
              <ExerciseIcon icon={e.icon ?? 'stehen'} category={e.category} size={64} className="mx-auto" />
              <p className="mt-1 text-[10px] leading-tight font-bold">{e.name}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Farben">
        <div className="grid grid-cols-3 gap-3">
          {colors.map(([name, cls, label]) => (
            <div key={name} className="text-center">
              <div className={`h-14 rounded-2xl ring-1 ring-black/5 ${cls}`} />
              <p className="mt-1 text-xs font-bold">{label}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Schrift">
        <Card className="space-y-2">
          <p className="text-4xl font-black text-ink">Überschrift</p>
          <p className="text-2xl font-extrabold text-ink">Zwischentitel</p>
          <p className="text-base">Normaler Text: Schultern locker, Bauch fest, lang machen.</p>
          <p className="text-sm text-bark">Kleiner Hinweistext</p>
          <p className="text-6xl font-black text-forest tabular-nums">0:45</p>
        </Card>
      </Section>

      <Section title="Buttons">
        <div className="space-y-3">
          <Button fullWidth size="lg" icon={<PlayIcon />}>Training starten</Button>
          <div className="flex flex-wrap gap-3">
            <Button variant="accent" icon={<PlusIcon />}>Neu</Button>
            <Button variant="secondary">Abbrechen</Button>
            <Button variant="ghost">Später</Button>
            <Button variant="danger" icon={<TrashIcon size={18} />} size="sm">Löschen</Button>
            <Button disabled size="sm">Deaktiviert</Button>
          </div>
          <div className="flex items-center gap-3">
            <IconButton label="Pause" icon={<PauseIcon />} />
            <IconButton label="Weiter" tone="forest" size="lg" icon={<PlayIcon size={28} />} />
            <IconButton label="Überspringen" icon={<SkipIcon />} />
            <IconButton label="Bearbeiten" tone="coral" icon={<EditIcon />} />
          </div>
        </div>
      </Section>

      <Section title="Chips / Kategorien">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ['Rücken', 'forest'],
              ['Core', 'coral'],
              ['Mobilisation', 'sky'],
              ['Dehnen', 'sunny'],
            ] as const
          ).map(([name, tone]) => (
            <Chip key={name} tone={tone} selected={filter === name} onClick={() => setFilter(name)}>
              {name}
            </Chip>
          ))}
        </div>
      </Section>

      <Section title="Karten">
        <div className="space-y-3">
          <Card interactive className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-forest-soft text-forest">
              <ClockIcon size={28} />
            </div>
            <div className="flex-1">
              <p className="font-extrabold text-ink">Unterarmstütz</p>
              <p className="text-sm text-bark">Core · 45 s</p>
            </div>
            <Chip tone="coral">Core</Chip>
          </Card>
          <div className="grid grid-cols-2 gap-3">
            <Card tone="coral">
              <FlameIcon className="text-coral" />
              <p className="mt-2 text-3xl font-black text-ink">4</p>
              <p className="text-sm font-bold">Tage in Folge</p>
            </Card>
            <Card tone="sky">
              <CheckIcon className="text-sky" />
              <p className="mt-2 text-3xl font-black text-ink">12</p>
              <p className="text-sm font-bold">Trainings</p>
            </Card>
          </div>
          <Card tone="forest">
            <p className="font-extrabold">Morgen-Routine</p>
            <p className="text-sm opacity-80">6 Übungen · 3 Runden · 12 min</p>
          </Card>
        </div>
      </Section>

      <Section title="Eingaben">
        <div className="space-y-3">
          <TextField label="Name der Übung" placeholder="z. B. Katze-Kuh" hint="Kurz und eindeutig" />
          <div className="relative">
            <SearchIcon className="absolute top-3 left-4 text-bark" />
            <input
              placeholder="Übung suchen …"
              className="h-12 w-full rounded-full bg-white pr-4 pl-12 ring-2 ring-sand outline-none focus:ring-forest"
            />
          </div>
          <Stepper label="Dauer" value={duration} onChange={setDuration} step={5} min={5} unit="s" />
          <Stepper label="Runden" value={rounds} onChange={setRounds} min={1} max={10} />
          <div className="flex items-center justify-between rounded-2xl bg-white p-3">
            <span className="font-bold text-ink">Schalter</span>
            <Switch label="Schalter" checked={switchOn} onChange={setSwitchOn} />
          </div>
        </div>
      </Section>

      <Section title="Fortschritt">
        <Card className="space-y-4">
          <ProgressBar label="Fitnesspunkte" value={56} />
          <ProgressBar label="Training" value={2} max={6} tone="coral" />
        </Card>
      </Section>
    </div>
  )
}
