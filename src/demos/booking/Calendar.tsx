import { useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { LuChevronLeft, LuChevronRight } from 'react-icons/lu'

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const same = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())

/**
 * Accessible month calendar (grid pattern): arrow keys move by day/week, Home/End to week edges,
 * PageUp/PageDown change month, Enter/Space selects. Disabled days are skipped for selection.
 */
export function Calendar({ value, onChange, isDisabled, maxDays = 60 }: { value: Date | null; onChange: (d: Date) => void; isDisabled: (d: Date) => boolean; maxDays?: number }) {
  const today = startOfDay(new Date())
  const last = new Date(today.getFullYear(), today.getMonth(), today.getDate() + maxDays)
  const [view, setView] = useState(() => new Date((value ?? today).getFullYear(), (value ?? today).getMonth(), 1))
  const [focus, setFocus] = useState<Date>(value ?? today)
  const gridRef = useRef<HTMLDivElement>(null)

  const cells = useMemo(() => {
    const first = new Date(view.getFullYear(), view.getMonth(), 1)
    const start = new Date(first)
    start.setDate(1 - first.getDay())
    return Array.from({ length: 42 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i))
  }, [view])

  const outOfRange = (d: Date) => d < today || d > last
  const disabled = (d: Date) => outOfRange(d) || isDisabled(d)

  const move = (d: Date) => {
    const clamped = d < today ? today : d > last ? last : d
    setFocus(clamped)
    if (clamped.getMonth() !== view.getMonth() || clamped.getFullYear() !== view.getFullYear()) setView(new Date(clamped.getFullYear(), clamped.getMonth(), 1))
    requestAnimationFrame(() => gridRef.current?.querySelector<HTMLButtonElement>('[data-focus="true"]')?.focus())
  }

  const onKey = (e: KeyboardEvent) => {
    const d = new Date(focus)
    const map: Record<string, () => void> = {
      ArrowLeft: () => d.setDate(d.getDate() - 1),
      ArrowRight: () => d.setDate(d.getDate() + 1),
      ArrowUp: () => d.setDate(d.getDate() - 7),
      ArrowDown: () => d.setDate(d.getDate() + 7),
      Home: () => d.setDate(d.getDate() - d.getDay()),
      End: () => d.setDate(d.getDate() + (6 - d.getDay())),
      PageUp: () => d.setMonth(d.getMonth() - 1),
      PageDown: () => d.setMonth(d.getMonth() + 1),
    }
    if (map[e.key]) {
      e.preventDefault()
      map[e.key]()
      move(d)
    }
  }

  const canPrev = view > new Date(today.getFullYear(), today.getMonth(), 1)
  const canNext = new Date(view.getFullYear(), view.getMonth() + 1, 1) <= last
  const monthLabel = view.toLocaleDateString('en-PH', { month: 'long', year: 'numeric' })

  return (
    <div className="w-full max-w-[420px]">
      <div className="mb-2 flex items-center justify-between">
        <button type="button" className="inline-flex size-11 items-center justify-center rounded-full disabled:opacity-30" onClick={() => setView(new Date(view.getFullYear(), view.getMonth() - 1, 1))} disabled={!canPrev} aria-label="Previous month">
          <LuChevronLeft aria-hidden="true" />
        </button>
        <p className="text-[17px] font-semibold" aria-live="polite" id="cal-label">
          {monthLabel}
        </p>
        <button type="button" className="inline-flex size-11 items-center justify-center rounded-full disabled:opacity-30" onClick={() => setView(new Date(view.getFullYear(), view.getMonth() + 1, 1))} disabled={!canNext} aria-label="Next month">
          <LuChevronRight aria-hidden="true" />
        </button>
      </div>
      <div role="grid" aria-labelledby="cal-label" ref={gridRef} onKeyDown={onKey} className="grid grid-cols-7 gap-1">
        {DAYS.map((d) => (
          <div key={d} role="columnheader" className="py-1 text-center text-[12px] font-semibold uppercase" style={{ color: 'var(--d-muted)' }}>
            <abbr title={d} className="no-underline">{d.slice(0, 2)}</abbr>
          </div>
        ))}
        {cells.map((d) => {
          const inMonth = d.getMonth() === view.getMonth()
          const sel = value && same(d, value)
          const isFocus = same(d, focus) && inMonth
          const dis = disabled(d)
          return (
            <div key={d.toISOString()} role="gridcell" aria-selected={!!sel}>
              {inMonth ? (
                <button
                  type="button"
                  data-focus={isFocus}
                  tabIndex={isFocus ? 0 : -1}
                  aria-disabled={dis}
                  aria-label={d.toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric' }) + (dis ? ' (unavailable)' : '')}
                  onClick={() => {
                    setFocus(d)
                    if (!dis) onChange(d)
                  }}
                  className="flex aspect-square min-h-10 w-full items-center justify-center rounded-full text-[15px] tabular-nums transition-colors"
                  style={{
                    background: sel ? 'var(--d-primary)' : 'transparent',
                    color: sel ? 'var(--d-on-primary)' : dis ? 'var(--d-muted)' : 'var(--d-fg)',
                    opacity: dis ? 0.4 : 1,
                    textDecoration: dis && !outOfRange(d) ? 'line-through' : 'none',
                    fontWeight: same(d, today) ? 700 : 500,
                    boxShadow: same(d, today) && !sel ? 'inset 0 0 0 1.5px var(--d-line)' : 'none',
                  }}
                >
                  {d.getDate()}
                </button>
              ) : (
                <span aria-hidden="true" className="block aspect-square" />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
