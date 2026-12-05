import type { ButtonHTMLAttributes } from 'react'

export type ChipTone = 'forest' | 'coral' | 'sunny' | 'sky' | 'bark'

const tones: Record<ChipTone, { soft: string; strong: string }> = {
  forest: { soft: 'bg-forest-soft text-forest-dark', strong: 'bg-forest text-white' },
  coral: { soft: 'bg-coral-soft text-coral-dark', strong: 'bg-coral text-white' },
  sunny: { soft: 'bg-sunny-soft text-bark-dark', strong: 'bg-sunny text-ink' },
  sky: { soft: 'bg-sky-soft text-sky', strong: 'bg-sky text-white' },
  bark: { soft: 'bg-sand text-bark-dark', strong: 'bg-bark text-white' },
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { tone?: ChipTone; selected?: boolean }

/** Kleines Etikett, z. B. für Kategorien. Mit onClick als Filter-Schalter nutzbar. */
export default function Chip({ tone = 'bark', selected, className = '', ...rest }: Props) {
  const t = tones[tone]
  return (
    <button
      type="button"
      className={`inline-flex h-8 items-center rounded-full px-3.5 text-sm font-bold transition ${
        selected ? t.strong : t.soft
      } ${rest.onClick ? 'active:scale-95' : 'pointer-events-none'} ${className}`}
      {...rest}
    />
  )
}
