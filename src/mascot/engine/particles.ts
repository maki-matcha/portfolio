// Pooled pixel particles: squares in Maki's palette, no soft glows.
// No allocations per frame: a fixed pool is reused.
import { PALETTE } from '../art/palette'
import type { Frame } from './atlas'

export type Kind = 'dust' | 'spark' | 'note' | 'z' | 'confetti' | 'sweat' | 'ring' | 'speed' | 'after' | 'burst'

type P = {
  live: boolean
  kind: Kind
  x: number
  y: number
  vx: number
  vy: number
  g: number
  age: number
  life: number
  size: number
  color: string
  frame: Frame | null
  flip: boolean
}

const MAX = 150
const CONFETTI = [PALETTE.R, PALETTE.Y, PALETTE.X, PALETTE.N, PALETTE.y]
// little pixel glyphs: a music note and a "z"
const NOTE = ['.##', '.#.', '.#.', '##.', '##.']
const ZED = ['###', '..#', '.#.', '#..', '###']

export class Particles {
  pool: P[] = Array.from({ length: MAX }, () => ({
    live: false, kind: 'dust' as Kind, x: 0, y: 0, vx: 0, vy: 0, g: 0, age: 0, life: 1, size: 2, color: '#000', frame: null, flip: false,
  }))
  enabled = true

  spawn(kind: Kind, x: number, y: number, o: Partial<Omit<P, 'live' | 'kind' | 'x' | 'y'>> = {}) {
    if (!this.enabled) return
    const p = this.pool.find((q) => !q.live)
    if (!p) return
    p.live = true
    p.kind = kind
    p.x = x
    p.y = y
    p.vx = o.vx ?? 0
    p.vy = o.vy ?? 0
    p.g = o.g ?? 0
    p.age = 0
    p.life = o.life ?? 0.5
    p.size = o.size ?? 2
    p.color = o.color ?? PALETTE.z
    p.frame = o.frame ?? null
    p.flip = o.flip ?? false
  }

  // ---- presets (S = sprite pixel scale) ----
  dust(x: number, y: number, S: number, n = 4, spread = 40) {
    for (let k = 0; k < n; k++) {
      const d = k % 2 ? 1 : -1
      this.spawn('dust', x + d * S * 2, y - S, { vx: d * (spread * 0.5 + Math.random() * spread), vy: -10 - Math.random() * 25, life: 0.35 + Math.random() * 0.2, size: S * (1 + (k % 2)), color: PALETTE.z })
    }
  }
  burst(x: number, y: number, S: number, n = 14, colors = [PALETTE.X, PALETTE.R, PALETTE.Y]) {
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2
      const v = 80 + Math.random() * 80
      this.spawn('burst', x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.4, size: S, color: colors[k % colors.length] })
    }
  }
  sparkles(x: number, y: number, S: number) {
    for (let k = 0; k < 5; k++) this.spawn('spark', x + (Math.random() - 0.5) * 30, y - Math.random() * 20, { vy: -30, life: 0.5 + Math.random() * 0.3, size: S, color: k % 2 ? PALETTE.Y : PALETTE.X })
  }
  confetti(x: number, y: number, S: number) {
    for (let k = 0; k < 24; k++) this.spawn('confetti', x, y, { vx: (Math.random() - 0.5) * 260, vy: -160 - Math.random() * 160, g: 600, life: 1.1, size: S, color: CONFETTI[k % CONFETTI.length] })
  }
  ring(x: number, y: number, S: number) {
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2
      this.spawn('ring', x, y, { vx: Math.cos(a) * 110, vy: Math.sin(a) * 30, life: 0.3, size: S, color: PALETTE.X })
    }
  }

  update(dt: number) {
    for (const p of this.pool) {
      if (!p.live) continue
      p.age += dt
      if (p.age >= p.life) {
        p.live = false
        continue
      }
      p.vy += p.g * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      if (p.kind === 'dust') p.vx *= 0.9
      if (p.kind === 'z' || p.kind === 'note') p.x += Math.sin(p.age * 6) * 0.3
    }
  }

  get count() {
    let n = 0
    for (const p of this.pool) if (p.live) n++
    return n
  }

  draw(ctx: CanvasRenderingContext2D, sheet: HTMLImageElement, S: number) {
    for (const p of this.pool) {
      if (!p.live) continue
      const k = 1 - p.age / p.life
      if (p.kind === 'after' && p.frame) {
        const [sx, sy, w, h] = p.frame.r
        ctx.globalAlpha = 0.45 * k
        ctx.save()
        ctx.translate(Math.round(p.x), Math.round(p.y))
        if (p.flip) ctx.scale(-1, 1)
        ctx.drawImage(sheet, sx, sy, w, h, -p.frame.ax * S, -p.frame.ay * S, w * S, h * S)
        ctx.restore()
        ctx.globalAlpha = 1
        continue
      }
      ctx.fillStyle = p.color
      const x = Math.round(p.x / S) * S
      const y = Math.round(p.y / S) * S
      if (p.kind === 'note' || p.kind === 'z') {
        ctx.globalAlpha = Math.min(1, k * 2)
        const glyph = p.kind === 'note' ? NOTE : ZED
        glyph.forEach((row, gy) => {
          for (let gx = 0; gx < row.length; gx++) if (row[gx] === '#') ctx.fillRect(x + gx * S, y + gy * S, S, S)
        })
        ctx.globalAlpha = 1
        continue
      }
      if (p.kind === 'speed') {
        ctx.globalAlpha = k
        ctx.fillRect(x, y, p.size * 6, S)
        ctx.globalAlpha = 1
        continue
      }
      const s = p.kind === 'dust' ? Math.max(S, Math.round((p.size * k) / S) * S) : p.size
      ctx.fillRect(x - s / 2, y - s / 2, s, s)
    }
  }
}
