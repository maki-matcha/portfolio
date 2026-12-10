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

  constructor() {
    this.ro = new ResizeObserver(() => this.markDirty())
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
    this.ro.disconnect()
    this.ro.observe(document.body) // content above a platform grew or shrank
    const sx = window.scrollX, sy = window.scrollY
    const els = document.querySelectorAll('[data-maki-platform], [data-maki-peek]')
    const out: Box[] = []
    els.forEach((el) => {
      const r = el.getBoundingClientRect()
      if (r.width < 40 || r.height < 8) return
      const st = getComputedStyle(el)
      if (st.visibility === 'hidden' || st.display === 'none') return
      out.push({
        el, left: r.left + sx, top: r.top + sy, right: r.right + sx, bottom: r.bottom + sy,
        peek: el.hasAttribute('data-maki-peek'), platform: el.hasAttribute('data-maki-platform'),
      })
      this.ro.observe(el)
    })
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
