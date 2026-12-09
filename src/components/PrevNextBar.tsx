import { Link } from 'react-router-dom'
import { LuArrowLeft, LuArrowRight } from 'react-icons/lu'
import { projectSequence } from '../content/demos'
import { ArrowLink } from './ui'

type Item = (typeof projectSequence)[number]

/** Walks Eagles → Shop → Booking → Coffee → Restaurant → PC parts → Clinic → back to Eagles. */
export function PrevNextBar({ current, back, flushBottom = false }: { current: string; back: { to: string; label: string }; flushBottom?: boolean }) {
  const i = projectSequence.findIndex((p) => p.path === current)
  const n = projectSequence.length
  const prev = projectSequence[(i - 1 + n) % n]
  const next = projectSequence[(i + 1) % n]
  return (
    <nav aria-label="Project navigation" className="border-t border-ink bg-ivory text-ink" style={{ fontFamily: 'var(--chakra-fonts-body)' }}>
      <div className={`wrap pt-10 md:pt-12 ${flushBottom ? 'pb-10 md:pb-12' : 'pb-14 md:pb-20'}`}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
          <NavCard item={prev} dir="prev" />
          <NavCard item={next} dir="next" />
        </div>
        <div className="mt-6 flex justify-center">
          <ArrowLink to={back.to}>{back.label}</ArrowLink>
        </div>
      </div>
    </nav>
  )
}

function NavCard({ item, dir }: { item: Item; dir: 'prev' | 'next' }) {
  const isNext = dir === 'next'
  return (
    <Link
      to={item.path}
      className={`group relative isolate flex min-h-[168px] overflow-hidden rounded-md border border-ink p-6 text-white transition hover:-translate-y-0.5 hover:border-orange-500 md:min-h-[240px] md:p-8 ${isNext ? 'justify-end text-right' : ''}`}
    >
      <img src={item.image} alt="" loading="lazy" decoding="async" className="absolute inset-0 -z-20 size-full object-cover transition-transform duration-700 group-hover:scale-[1.05]" />
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          background: `linear-gradient(${isNext ? 270 : 90}deg, rgba(10,14,30,.82) 0%, rgba(10,14,30,.55) 55%, rgba(10,14,30,.32) 100%)`,
        }}
      />
      <span className={`mt-auto flex items-end gap-4 ${isNext ? 'flex-row-reverse' : ''}`} style={{ textShadow: '0 1px 10px rgba(0,0,0,.45)' }}>
        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-white/80 transition group-hover:border-orange-500 group-hover:bg-orange-500">
          {isNext ? <LuArrowRight aria-hidden="true" size={20} /> : <LuArrowLeft aria-hidden="true" size={20} />}
        </span>
        <span className="min-w-0">
          <span className="label-caps block text-white/90">
            {isNext ? 'Next' : 'Previous'} · {item.type}
          </span>
          <span className="display mt-1 block text-[34px] leading-[0.95] md:text-[48px]">{item.name}</span>
        </span>
      </span>
    </Link>
  )
}
