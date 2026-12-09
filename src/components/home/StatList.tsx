import { animate, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { caseStudies, collegeProjects } from '../../content/projects'
import { demos } from '../../content/demos'

/** Every number is counted from the content files — nothing is typed in by hand. */
export const stats = [
  { value: caseStudies.length, suffix: '', label: 'Client site launched', labelMany: 'Client sites launched' },
  { value: demos.length, suffix: '', label: 'Demo site built', labelMany: 'Demo sites built' },
  { value: collegeProjects.length, suffix: '', label: 'School & intern project', labelMany: 'School & intern projects' },
]

function Counter({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -15% 0px' })
  const reduce = useReducedMotion()
  const [n, setN] = useState(reduce ? to : 0)
  useEffect(() => {
    if (!inView) return
    if (reduce) return setN(to)
    const c = animate(0, to, { duration: 1.1, ease: 'easeOut', onUpdate: (v) => setN(Math.round(v)) })
    return () => c.stop()
  }, [inView, to, reduce])
  return (
    <span ref={ref} aria-hidden="true">
      {String(n).padStart(2, '0')}
    </span>
  )
}

export function StatList({ className = '' }: { className?: string }) {
  return (
    <dl className={`divide-y divide-line border-y border-line ${className}`}>
      {stats.map((s) => (
        <div key={s.label} className="flex items-center gap-5 py-4">
          <dt className="sr-only">{s.value === 1 ? s.label : s.labelMany}</dt>
          <dd className="display w-[84px] shrink-0 text-[52px] leading-none text-blue-500">
            <Counter to={s.value} />
            <span className="sr-only">{s.value}</span>
          </dd>
          <dd aria-hidden="true" className="label-caps text-[11px] text-ink">
            {s.value === 1 ? s.label : s.labelMany}
          </dd>
        </div>
      ))}
    </dl>
  )
}
