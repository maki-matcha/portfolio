// Runs Maki: one transparent full-viewport canvas (pointer-events: none), a
// small invisible hit-box that follows him (so clicks and drags on him work
// while the page underneath stays clickable), and a tooltip.
import { loadSheet } from './atlas'
import { Particles } from './particles'
import { Sfx } from '../audio/sfx'
import { World } from '../world/world'
import { Brain, type Env } from '../brain/brain'

const LINES = [
  'one more run…',
  'need a hunting buddy?',
  'gonna farm materials after this',
  'eco round. saving for later.',
  'I clutched a 1v3 once. once.',
  'new build. died faster.',
  'swinging by later!',
  'this blade needs sharpening…',
  'boss fight at 9, brb',
]

export type Runtime = { destroy(): void; setSound(on: boolean): void; route(): void }

export async function startMaki(opts: { sound: boolean }): Promise<Runtime> {
  const sheet = await loadSheet()
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const touch = matchMedia('(hover: none)').matches
  const env: Env = { S: 2, touch, reduced, dev: import.meta.env.DEV }

  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:40'
  const hit = document.createElement('div')
  hit.setAttribute('aria-hidden', 'true')
  hit.style.cssText = 'position:fixed;left:0;top:0;z-index:41;cursor:grab;touch-action:none;pointer-events:auto'
  const tip = document.createElement('div')
  tip.setAttribute('aria-hidden', 'true')
  tip.style.cssText =
    'position:fixed;left:0;top:0;z-index:42;pointer-events:none;padding:4px 8px;background:#140E12;color:#F2F5FA;font:600 12px/1.3 inherit;border:2px solid #F2F5FA;box-shadow:0 0 0 2px #140E12;white-space:nowrap;opacity:0;transition:opacity .12s'
  document.body.append(canvas, hit, tip)
  const ctx = canvas.getContext('2d')!

  const world = new World()
  const fx = new Particles()
  fx.enabled = !reduced
  const sfx = new Sfx()
  sfx.enabled = opts.sound
  const brain = new Brain(env, world, fx, sfx)
  if (env.dev) (window as unknown as { __maki?: Brain }).__maki = brain // for poking at him in dev tools

  // ---- sizing ----
  let dpr = 1
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(window.innerWidth * dpr)
    canvas.height = Math.round(window.innerHeight * dpr)
  }
  resize()
  window.addEventListener('resize', resize)

  // ---- input ----
  let down: { x: number; y: number } | null = null
  let dragging = false
  const onMove = (e: PointerEvent) => {
    brain.pointerMove(e.clientX, e.clientY)
    if (down && !dragging && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) {
      dragging = true
      hit.style.cursor = 'grabbing'
      brain.startDrag()
    }
  }
  const onUp = () => {
    if (!down) return
    if (dragging) brain.endDrag()
    else brain.click()
    down = null
    dragging = false
    hit.style.cursor = 'grab'
  }
  const onDown = (e: PointerEvent) => {
    e.preventDefault()
    sfx.unlock()
    down = { x: e.clientX, y: e.clientY }
    brain.pointerMove(e.clientX, e.clientY)
    hit.setPointerCapture?.(e.pointerId)
  }
  const onKey = () => brain.input()
  let tipTimer = 0
  const onEnter = () => {
    brain.hover(true)
    tip.textContent = Math.random() < 0.25 ? LINES[Math.floor(Math.random() * LINES.length)] : 'Maki'
    tip.style.opacity = '1'
    clearTimeout(tipTimer)
    tipTimer = window.setTimeout(() => (tip.style.opacity = '0'), 2600)
  }
  const onLeave = () => {
    brain.hover(false)
    tip.style.opacity = '0'
  }
  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('pointerup', onUp)
  window.addEventListener('pointercancel', onUp)
  window.addEventListener('keydown', onKey)
  hit.addEventListener('pointerdown', onDown)
  hit.addEventListener('pointerenter', onEnter)
  hit.addEventListener('pointerleave', onLeave)
  // the first click anywhere unlocks audio
  const unlock = () => sfx.unlock()
  window.addEventListener('pointerdown', unlock, { once: true })

  // ---- loop (paused while the tab is hidden) ----
  let raf = 0
  let last = performance.now()
  let lastScroll = window.scrollY
  const tick = (t: number) => {
    raf = requestAnimationFrame(tick)
    const dt = Math.min(0.05, (t - last) / 1000)
    last = t
    world.refresh()
    const sy = window.scrollY
    if (sy !== lastScroll) {
      brain.onScroll(sy - lastScroll, dt)
      lastScroll = sy
    }
    brain.update(dt, t / 1000)
    fx.update(dt)
    draw()
  }
  const onVis = () => {
    cancelAnimationFrame(raf)
    if (!document.hidden) {
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }
  }
  document.addEventListener('visibilitychange', onVis)
  raf = requestAnimationFrame(tick)

  // ---- drawing ----
  const pixelLine = (x1: number, y1: number, x2: number, y2: number, S: number) => {
    const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / S)
    ctx.fillStyle = '#140E12'
    for (let k = 0; k <= n; k++) {
      const x = Math.round((x1 + ((x2 - x1) * k) / n) / S) * S
      const y = Math.round((y1 + ((y2 - y1) * k) / n) / S) * S
      ctx.fillRect(x - S / 2, y - S / 2, S, S)
    }
  }

  function draw() {
    const S = env.S
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.imageSmoothingEnabled = false
    fx.draw(ctx, sheet, S)
    if (brain.line) pixelLine(brain.line.x1, brain.line.y1, brain.line.x2, brain.line.y2, S)
    if (brain.hidden) {
      hit.style.display = 'none'
      return
    }
    const f = brain.anim.frame
    const [sx, sy, w, h] = f.r
    const px = brain.pin === 'hand' && f.hx != null ? f.hx : f.ax
    const py = brain.pin === 'hand' && f.hy != null ? f.hy : f.ay
    const X = Math.round(brain.x)
    const Y = Math.round(brain.y + brain.offsetY)
    ctx.save()
    if (brain.clip) {
      const c = brain.clip
      ctx.beginPath()
      ctx.rect(c.left, c.top, c.right - c.left, c.bottom - c.top)
      ctx.clip()
    }
    ctx.globalAlpha = brain.alpha
    ctx.translate(X, Y)
    if (brain.tilt) ctx.rotate(brain.tilt)
    ctx.drawImage(sheet, sx, sy, w, h, -px * S, -py * S, w * S, h * S)
    ctx.restore()

    // hit-box over the sprite (unrotated bounds are close enough)
    const left = X - px * S, top = Y - py * S
    hit.style.display = 'block'
    hit.style.width = `${w * S}px`
    hit.style.height = `${h * S}px`
    hit.style.transform = `translate(${left}px, ${top}px)`
    tip.style.transform = `translate(${Math.round(left + (w * S) / 2)}px, ${Math.round(top - 30)}px) translateX(-50%)`
  }

  return {
    destroy() {
      cancelAnimationFrame(raf)
      clearTimeout(tipTimer)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', unlock)
      document.removeEventListener('visibilitychange', onVis)
      world.dispose()
      sfx.dispose()
      canvas.remove()
      hit.remove()
      tip.remove()
    },
    setSound(on: boolean) {
      sfx.enabled = on
    },
    route() {
      world.markDirty()
      brain.onRoute()
    },
  }
}

