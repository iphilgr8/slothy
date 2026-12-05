type Props = { value: number; max?: number; tone?: 'forest' | 'coral' | 'sunny'; label?: string }

const fills = { forest: 'bg-forest', coral: 'bg-coral', sunny: 'bg-sunny' }

export default function ProgressBar({ value, max = 100, tone = 'forest', label }: Props) {
  const pct = Math.round((Math.min(max, Math.max(0, value)) / max) * 100)
  return (
    <div>
      {label && (
        <div className="mb-1.5 flex justify-between text-sm font-bold">
          <span>{label}</span>
          <span className="tabular-nums text-bark">{pct} %</span>
        </div>
      )}
      <div className="h-4 overflow-hidden rounded-full bg-sand" role="progressbar" aria-valuenow={value} aria-valuemax={max}>
        <div className={`h-full rounded-full transition-[width] duration-700 ${fills[tone]}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
