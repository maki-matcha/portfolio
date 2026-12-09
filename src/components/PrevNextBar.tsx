import { Link } from 'react-router-dom'
import { LuArrowLeft, LuArrowRight } from 'react-icons/lu'
import { projectSequence } from '../content/demos'
import { ArrowLink } from './ui'

/** Walks Eagles → Shop → Booking → Coffee → Restaurant → back to Eagles. */
export function PrevNextBar({ current, back }: { current: string; back: { to: string; label: string } }) {
  const i = projectSequence.findIndex((p) => p.path === current)
  const n = projectSequence.length
  const prev = projectSequence[(i - 1 + n) % n]
  const next = projectSequence[(i + 1) % n]
  return (
    <nav aria-label="Project navigation" className="border-t border-ink bg-ivory font-body text-ink" style={{ fontFamily: 'var(--chakra-fonts-body)' }}>
      <div className="wrap grid grid-cols-1 gap-4 py-8 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:items-center">
        <Link to={prev.path} className="group flex min-h-14 items-center gap-4 rounded-md border border-line p-4 transition hover:-translate-y-0.5 hover:border-orange-500">
          <LuArrowLeft aria-hidden="true" className="shrink-0 transition-transform group-hover:-translate-x-1" />
          <span className="min-w-0">
            <span className="label-caps block text-muted">Previous · {prev.type}</span>
            <span className="display block truncate text-[26px]">{prev.name}</span>
          </span>
        </Link>
        <div className="flex justify-center">
          <ArrowLink to={back.to}>{back.label}</ArrowLink>
        </div>
        <Link to={next.path} className="group flex min-h-14 items-center justify-end gap-4 rounded-md border border-line p-4 text-right transition hover:-translate-y-0.5 hover:border-orange-500">
          <span className="min-w-0">
            <span className="label-caps block text-muted">Next · {next.type}</span>
            <span className="display block truncate text-[26px]">{next.name}</span>
          </span>
          <LuArrowRight aria-hidden="true" className="shrink-0 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </nav>
  )
}
