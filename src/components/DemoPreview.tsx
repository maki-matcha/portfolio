import { useEffect, useRef, useState, type ReactNode } from 'react'

const HOVER_DELAY = 300
const HOLD_DELAY = 450
const PAGE_W = 1280

/**
 * Wraps a demo card. Hovering with a mouse (or pressing and holding on a touch screen)
 * loads the demo page itself into the thumbnail, scaled down, and slowly scrolls through it.
 * A long press never opens the link; a normal tap or click still does.
 */
export function usePreviewTrigger() {
  const [open, setOpen] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const held = useRef(false)
  const start = useRef<{ x: number; y: number } | null>(null)

  const clear = () => window.clearTimeout(timer.current)
  useEffect(() => clear, [])

  const handlers = {
    onPointerEnter: (e: React.PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      clear()
      timer.current = window.setTimeout(() => setOpen(true), HOVER_DELAY)
    },
    onPointerLeave: (e: React.PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      clear()
      setOpen(false)
    },
    onTouchStart: (e: React.TouchEvent) => {
      held.current = false
      start.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
      clear()
      timer.current = window.setTimeout(() => {
        held.current = true
        setOpen(true)
      }, HOLD_DELAY)
    },
    onTouchMove: (e: React.TouchEvent) => {
      const s = start.current
      if (!s || held.current) return
      const t = e.touches[0]
      if (Math.abs(t.clientX - s.x) > 10 || Math.abs(t.clientY - s.y) > 10) clear() // scrolling, not holding
    },
    onTouchEnd: () => {
      clear()
      if (held.current) setOpen(false)
    },
    onTouchCancel: () => {
      clear()
      setOpen(false)
    },
    onContextMenu: (e: React.MouseEvent) => {
      if (held.current || open) e.preventDefault()
    },
    onClick: (e: React.MouseEvent) => {
      if (held.current) {
        e.preventDefault()
        held.current = false
      }
    },
  }
  return { open, handlers }
}

/** The scaled live page. Mount it only while the preview is open. */
export function LivePreview({ src, title }: { src: string; title: string }) {
  const box = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const [scale, setScale] = useState(0.3)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / PAGE_W))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Slow scroll through the page once it has loaded (skipped for reduced motion).
  useEffect(() => {
    if (!loaded || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const win = frame.current?.contentWindow
    if (!win) return
    let raf = 0
    let last = 0
    const begin = window.setTimeout(() => {
      const step = (t: number) => {
        const dt = last ? t - last : 16
        last = t
        const doc = win.document.scrollingElement
        if (!doc) return
        doc.scrollTop += dt * 0.35 // ~350px a second in page pixels
        if (doc.scrollTop + win.innerHeight < doc.scrollHeight - 2) raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    }, 700)
    return () => {
      window.clearTimeout(begin)
      cancelAnimationFrame(raf)
    }
  }, [loaded])

  return (
    <div ref={box} className="pointer-events-none absolute inset-0 overflow-hidden bg-ivory" aria-hidden="true">
      <iframe
        ref={frame}
        src={src}
        title={title}
        tabIndex={-1}
        loading="eager"
        onLoad={() => {
          const doc = frame.current?.contentDocument
          if (doc) {
            const s = doc.createElement('style')
            s.textContent = 'html{scrollbar-width:none}html::-webkit-scrollbar{display:none}'
            doc.head.appendChild(s)
          }
          setLoaded(true)
        }}
        className="origin-top-left border-0 transition-opacity duration-300"
        style={{ width: PAGE_W, height: `${100 / scale}%`, transform: `scale(${scale})`, opacity: loaded ? 1 : 0 }}
      />
      {!loaded && <span className="absolute inset-0 animate-pulse bg-ink/10" />}
    </div>
  )
}

export function PreviewBadge({ children }: { children: ReactNode }) {
  return <span className="absolute top-3 right-3 rounded-full bg-ink px-2.5 py-1 text-[11px] font-bold tracking-wide text-ivory uppercase">{children}</span>
}
