import type { ReactNode } from 'react'

type Props = { title: string; subtitle?: string; action?: ReactNode }

export default function PageHeader({ title, subtitle, action }: Props) {
  return (
    <header className="mb-6 flex items-start justify-between gap-4">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-ink">{title}</h1>
        {subtitle && <p className="mt-1 text-bark">{subtitle}</p>}
      </div>
      {action}
    </header>
  )
}
