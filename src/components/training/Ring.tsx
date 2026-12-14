import type { ReactNode } from 'react'

type Props = { progress: number; size?: number; stroke?: number; color: string; track?: string; children?: ReactNode }

/** Kreisförmiger Fortschritt (0–1) mit Inhalt in der Mitte */
export default function Ring({ progress, size = 280, stroke = 16, color, track = 'var(--color-sand)', children }: Props) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const p = Math.min(1, Math.max(0, progress))
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" style={{ stroke: track }} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - p)}
          style={{ stroke: color, transition: 'stroke 0.4s' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  )
}
