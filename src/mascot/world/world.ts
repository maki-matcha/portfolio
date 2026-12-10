// Page geometry: things Maki can stand on (data-maki-platform) and peek into
// (data-maki-peek). Rectangles are cached in document coordinates and only
// re-measured when something changes (resize, DOM change, route change),
// never inside the frame loop. Viewport position = doc position - scroll.

export type Box = { el: Element; left: number; top: number; right: number; bottom: number; peek: boolean; platform: boolean }

export class World {
  boxes: Box[] = []
  private ro: ResizeObserver
  private mo: MutationObserver
  private dirty = true
  private timer = 0
  private sizes = new WeakMap<Element, string>()
  private observed = new Set<Element>()

  constructor() {
    // A ResizeObserver always reports once when an element is first observed;
    // only a real size change counts, or re-measuring would trigger itself.
    this.ro = new ResizeObserver((entries) => {
      let changed = false
      for (const e of entries) {
        const size = `${Math.round(e.contentRect.width)}x${Math.round(e.contentRect.height)}`
        if (this.sizes.get(e.target) !== size) {
          if (this.sizes.has(e.target)) changed = true
          this.sizes.set(e.target, size)
        }
      }
      if (changed) this.markDirty()
    })
    this.ro.observe(document.body) // content above a platform grew or shrank
    this.mo = new MutationObserver(() => this.markDirty())
    this.mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-maki-platform', 'data-maki-peek'] })
    window.addEventListener('resize', this.markDirty)
  }

  markDirty = () => {
    // at most one re-measure every 150 ms, however many changes come in
    if (this.timer) return
    this.timer = window.setTimeout(() => {
      this.timer = 0
      this.dirty = true
    }, 150)
  }

  /** Called once per frame, before anything reads positions. */
  refresh() {
    if (!this.dirty) return
    this.dirty = false
    const sx = window.scrollX, sy = window.scrollY
    const els = document.querySelectorAll('[data-maki-platform], [data-maki-peek]')
    // keep each element's Box object, so "the platform he stands on" stays the
    // same object across re-measures
    const old = new Map(this.boxes.map((b) => [b.el, b]))
    const out: Box[] = []
    els.forEach((el) => {
      const r = el.getBoundingClientRect()
      if (r.width < 40 || r.height < 8) return
      const st = getComputedStyle(el)
      if (st.visibility === 'hidden' || st.display === 'none') return
      const fresh = {
        el, left: r.left + sx, top: r.top + sy, right: r.right + sx, bottom: r.bottom + sy,
        peek: el.hasAttribute('data-maki-peek'), platform: el.hasAttribute('data-maki-platform'),
      }
      const box = old.get(el)
      out.push(box ? Object.assign(box, fresh) : fresh)
      if (!this.observed.has(el)) {
        this.observed.add(el)
        this.ro.observe(el)
      }
    })
    // stop watching elements that left the page
    for (const el of this.observed) if (!el.isConnected) {
      this.observed.delete(el)
      this.ro.unobserve(el)
    }
    this.boxes = out
  }

  /** Platforms whose top edge is inside the viewport, in viewport coordinates. */
  platformsInView(margin = 0) {
    const sy = window.scrollY, vh = window.innerHeight
    return this.boxes.filter((b) => b.platform && b.top - sy > margin && b.top - sy < vh - margin)
  }

  dispose() {
    this.ro.disconnect()
    this.mo.disconnect()
    window.removeEventListener('resize', this.markDirty)
    clearTimeout(this.timer)
  }
}
