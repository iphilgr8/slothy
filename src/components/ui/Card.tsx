import type { HTMLAttributes } from 'react'

type Tone = 'white' | 'sand' | 'forest' | 'coral' | 'sunny' | 'sky'

const tones: Record<Tone, string> = {
  white: 'bg-white',
  sand: 'bg-sand',
  forest: 'bg-forest text-white',
  coral: 'bg-coral-soft',
  sunny: 'bg-sunny-soft',
  sky: 'bg-sky-soft',
}

type Props = HTMLAttributes<HTMLDivElement> & { tone?: Tone; interactive?: boolean }

export default function Card({ tone = 'white', interactive, className = '', ...rest }: Props) {
  return (
    <div
      className={`rounded-3xl p-5 shadow-soft ${tones[tone]} ${
        interactive ? 'cursor-pointer transition active:scale-[0.98]' : ''
      } ${className}`}
      {...rest}
    />
  )
}
