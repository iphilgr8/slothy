import type { TextareaHTMLAttributes } from 'react'

type Props = TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }

export default function TextArea({ label, id, className = '', ...rest }: Props) {
  const inputId = id ?? `f-${label.replace(/\s+/g, '-').toLowerCase()}`
  return (
    <label htmlFor={inputId} className={`block ${className}`}>
      <span className="mb-1.5 block text-sm font-bold text-bark-dark">{label}</span>
      <textarea
        id={inputId}
        rows={4}
        className="w-full resize-none rounded-2xl bg-white px-4 py-3 text-base text-ink ring-2 ring-sand outline-none transition placeholder:text-bark/60 focus:ring-forest"
        {...rest}
      />
    </label>
  )
}
