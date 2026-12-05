import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'accent' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  size?: Size
  icon?: ReactNode
  fullWidth?: boolean
}

const variants: Record<Variant, string> = {
  primary: 'bg-forest text-white shadow-pop hover:bg-forest-dark',
  accent: 'bg-coral text-white shadow-pop hover:bg-coral-dark',
  secondary: 'bg-white text-forest ring-2 ring-sand hover:ring-forest/40',
  ghost: 'bg-transparent text-bark-dark hover:bg-sand/60',
  danger: 'bg-coral-soft text-coral-dark hover:bg-coral/20',
}

const sizes: Record<Size, string> = {
  sm: 'h-9 px-4 text-sm gap-1.5',
  md: 'h-12 px-6 text-base gap-2',
  lg: 'h-16 px-8 text-lg gap-2.5',
}

export default function Button({
  variant = 'primary',
  size = 'md',
  icon,
  fullWidth,
  className = '',
  children,
  ...rest
}: Props) {
  return (
    <button
      className={`inline-flex items-center justify-center rounded-full font-extrabold transition active:translate-y-0.5 active:shadow-none disabled:pointer-events-none disabled:opacity-40 ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  )
}
