type Props = {
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  unit?: string
}

/** Zahl mit − / + einstellen, z. B. Dauer in Sekunden oder Runden. */
export default function Stepper({ label, value, onChange, min = 0, max = 999, step = 1, unit }: Props) {
  const set = (v: number) => onChange(Math.min(max, Math.max(min, v)))
  const btn =
    'flex h-11 w-11 items-center justify-center rounded-full bg-sand text-2xl font-extrabold text-bark-dark transition active:scale-90 disabled:opacity-30'
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-white p-2 pl-4 ring-2 ring-sand">
      <span className="text-sm font-bold text-bark-dark">{label}</span>
      <div className="flex items-center gap-2">
        <button type="button" className={btn} onClick={() => set(value - step)} disabled={value <= min} aria-label={`${label} verringern`}>
          −
        </button>
        <span className="min-w-14 text-center text-lg font-extrabold text-ink tabular-nums">
          {value}
          {unit && <span className="ml-0.5 text-sm font-bold text-bark">{unit}</span>}
        </span>
        <button type="button" className={btn} onClick={() => set(value + step)} disabled={value >= max} aria-label={`${label} erhöhen`}>
          +
        </button>
      </div>
    </div>
  )
}
