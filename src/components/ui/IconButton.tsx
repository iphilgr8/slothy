import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string
  icon: ReactNode
  tone?: 'light' | 'forest' | 'coral'
  size?: 'md' | 'lg'
}

const tones = {
  light: 'bg-white text-bark-dark ring-2 ring-sand hover:ring-forest/40',
  forest: 'bg-forest text-white shadow-pop hover:bg-forest-dark',
  coral: 'bg-coral text-white shadow-pop hover:bg-coral-dark',
}

export default function IconButton({ label, icon, tone = 'light', size = 'md', className = '', ...rest }: Props) {
  const dim = size === 'lg' ? 'h-16 w-16' : 'h-11 w-11'
  return (
    <button
      aria-label={label}
      title={label}
      className={`inline-flex shrink-0 items-center justify-center rounded-full transition active:translate-y-0.5 active:shadow-none disabled:opacity-40 ${dim} ${tones[tone]} ${className}`}
      {...rest}
    >
      {icon}
    </button>
  )
}
