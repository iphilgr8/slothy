type Props = { title: string; text: string }

export default function PagePlaceholder({ title, text }: Props) {
  return (
    <section>
      <h1 className="text-3xl font-extrabold text-forest">{title}</h1>
      <div className="mt-6 rounded-3xl border-2 border-dashed border-bark/25 bg-white/60 p-8 text-center text-bark">
        {text}
      </div>
    </section>
  )
}
