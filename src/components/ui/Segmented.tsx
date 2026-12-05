import type { ReactNode } from 'react'

type Option<T extends string> = { value: T; label: string; icon?: ReactNode }
type Props<T extends string> = { options: Option<T>[]; value: T; onChange: (v: T) => void; label?: string }

/** Umschalter zwischen wenigen Optionen, z. B. Dauer / Wiederholungen */
export default function Segmented<T extends string>({ options, value, onChange, label }: Props<T>) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-full bg-sand p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={`flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full text-sm font-extrabold transition ${
            value === o.value ? 'bg-white text-forest shadow-soft' : 'text-bark-dark/70'
          }`}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  )
}
