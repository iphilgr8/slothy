import type { InputHTMLAttributes } from 'react'

type Props = InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }

export default function TextField({ label, hint, id, className = '', ...rest }: Props) {
  const inputId = id ?? `f-${label.replace(/\s+/g, '-').toLowerCase()}`
  return (
    <label htmlFor={inputId} className={`block ${className}`}>
      <span className="mb-1.5 block text-sm font-bold text-bark-dark">{label}</span>
      <input
        id={inputId}
        className="h-12 w-full rounded-2xl bg-white px-4 text-base text-ink ring-2 ring-sand outline-none transition placeholder:text-bark/60 focus:ring-forest"
        {...rest}
      />
      {hint && <span className="mt-1 block text-xs text-bark">{hint}</span>}
    </label>
  )
}
