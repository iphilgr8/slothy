import type { ReactNode } from 'react'
import PageHeader from './ui/PageHeader'

type Props = { title: string; text: string; children?: ReactNode }

export default function PagePlaceholder({ title, text, children }: Props) {
  return (
    <section>
      <PageHeader title={title} />
      <div className="rounded-3xl border-2 border-dashed border-bark/30 bg-white/60 p-8 text-center text-bark">
        {text}
      </div>
      {children}
    </section>
  )
}
