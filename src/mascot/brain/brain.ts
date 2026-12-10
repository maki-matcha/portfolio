// Maki's brain: a small typed state machine plus the physics that moves him.
// Positions are viewport pixels; (x, y) is where his feet touch the ground.
// When he stands on a platform he rides it as the page scrolls.
import { Player, type Frame } from '../engine/atlas'
import { Particles } from '../engine/particles'
import type { Sfx } from '../audio/sfx'
import type { World, Box } from '../world/world'

export type State =
  | 'idle' | 'fidget' | 'follow' | 'jump' | 'fall' | 'land' | 'dance' | 'dragged'
  | 'thrown' | 'peek' | 'parkour' | 'climb' | 'power' | 'catchUp' | 'sleep'

export type Env = { S: number; touch: boolean; reduced: boolean; dev: boolean }
type Surface = { kind: 'floor' } | { kind: 'plat'; box: Box }
type Pointer = { x: number; y: number; has: boolean; movedAt: number; restSince: number }

const G = 1900 // gravity, px/s²
const WALK = 75
const RUN = 210
const FIDGETS = ['console', 'watch', 'greatsword', 'fingerGun', 'glasses', 'stretch', 'lineDangle']
const DANCES = ['shuffle', 'spin', 'robot', 'airGuitar', 'victory', 'headBob']
const JINGLES = ['jingle', 'jingle2', 'jingle3'] as const
const rand = (a: number, b: number) => a + Math.random() * (b - a)
const pick = <T,>(list: T[], not?: T) => {
  const options = list.filter((v) => v !== not)
  return options[Math.floor(Math.random() * options.length)]
}
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

export class Brain {
  state: State = 'idle'
  stateT = 0
  x = 0
  y = 0
  vx = 0
  vy = 0
  dir: 1 | -1 = 1
  surface: Surface = { kind: 'floor' }
  anim = new Player()
  pointer: Pointer = { x: 0, y: 0, has: false, movedAt: 0, restSince: 0 }
  now = 0
  lastInput = 0
  hidden = false // during a teleport
  alpha = 1

  // drawing extras
  tilt = 0 // rotation in radians
  pin: 'feet' | 'hand' = 'feet'
  line: { x1: number; y1: number; x2: number; y2: number } | null = null
  clip: { left: number; top: number; right: number; bottom: number } | null = null
  offsetY = 0 // small visual offset (peek pop-up, wake hop)

  // per-state memory
  private airTop = 0
  private nextFidget = rand(8, 15)
  private lastFidget = ''
  private lastDance = ''
  private danceEnd = 0
  private danceQueue = 0
  private noteT = 0
  private clicks: number[] = []
  private dragStyle: 'collar' | 'swing' = 'swing'
  private drag = { theta: 0, omega: 0, lastVx: 0, hist: [] as { x: number; y: number; t: number }[] }
  private sub = '' // sub-phase within a state
  private subT = 0
  private target: { box: Box | null; x: number; kind?: string; side?: number; rel?: number } = { box: null, x: 0 }
  private hoverSince = 0
  private lastHop = 0
  private wanderAt = 0
  private glintAt = 0
  private blinkAt = 0
  private stepFrame = -1
  private peekRect = { left: 0, top: 0, right: 0, bottom: 0 }

  constructor(public env: Env, public world: World, public fx: Particles, public sfx: Sfx) {
    this.anim.onFrame = (f) => this.onFrameCue(f)
    this.x = window.innerWidth - (env.touch || env.reduced ? 48 : 90)
    this.y = this.floorY()
  }

  // ---------- helpers ----------
  get S() {
    return this.env.S
  }
  floorY() {
    return window.innerHeight - 4
  }
  private side() {
    return this.dir === 1 ? 'r' : 'l'
  }
  private boxTop(b: Box) {
    return b.top - window.scrollY
  }
  private boxLeft(b: Box) {
    return b.left - window.scrollX
  }
  private boxRight(b: Box) {
    return b.right - window.scrollX
  }
  private groundY() {
    return this.surface.kind === 'plat' ? this.boxTop(this.surface.box) : this.floorY()
  }
  private extents(): [number, number] {
    const pad = 8 * this.S
    if (this.surface.kind === 'plat') return [this.boxLeft(this.surface.box) + pad, this.boxRight(this.surface.box) - pad]
    return [pad + 4, window.innerWidth - pad - 4]
  }
  private grounded() {
    return ['idle', 'follow', 'fidget', 'dance', 'land', 'sleep'].includes(this.state)
  }

  set(state: State, why = '') {
    if (this.env.dev && state !== this.state) console.debug(`[maki] ${this.state} -> ${state}${why ? ` (${why})` : ''}`)
    this.state = state
    this.stateT = 0
    this.sub = ''
    this.subT = 0
    this.tilt = 0
    this.pin = 'feet'
    this.line = null
    this.clip = null
    this.offsetY = 0
  }

  private sound(name: Parameters<Sfx['play']>[0], gap = 0) {
    this.sfx.play(name, gap)
  }

  private onFrameCue(f: Frame) {
    if (!f.fx || this.env.reduced) return
    const S = this.S
    const headY = this.y - 44 * S
    switch (f.fx) {
      case 'sparkles':
        this.fx.sparkles(this.x, headY + 20 * S, S)
        this.sound('pop')
        break
      case 'glint':
        this.fx.sparkles(this.x - 14 * S, this.y - 30 * S, S)
        break
      case 'poof':
        this.fx.dust(this.x - 12 * S, this.y - 10 * S, S, 6, 60)
        break
      case 'click':
        this.sound('click')
        break
      case 'z':
        this.fx.spawn('z', this.x + this.dir * 16 * S, this.y - 18 * S, { vy: -18, life: 2, size: S, color: '#5A6478' })
        this.sound('snore', 1500)
        break
      case 'confetti':
        this.fx.confetti(this.x, headY, S)
        break
      case 'burst':
        this.fx.burst(this.x, this.y - 24 * S, S, 18)
        break
      case 'notes':
        this.fx.spawn('note', this.x + rand(-20, 20), headY, { vy: -40, life: 1, color: '#D4364A' })
        break
      case 'bigDust':
        this.fx.dust(this.x, this.y, S, 8, 90)
        break
    }
  }

  // ---------- input from the runtime ----------
  input() {
    this.lastInput = this.now
    if (this.state === 'sleep' && this.sub !== 'wake') this.wake()
  }

  pointerMove(x: number, y: number) {
    const p = this.pointer
    if (p.has && Math.hypot(x - p.x, y - p.y) > 2) {
      p.movedAt = this.now
      p.restSince = this.now
      this.input()
    }
    p.x = x
    p.y = y
    p.has = true
    if (this.state === 'dragged') {
      this.drag.hist.push({ x, y, t: this.now })
      while (this.drag.hist.length > 6) this.drag.hist.shift()
    }
  }

  hover(on: boolean) {
    this.hoverSince = on ? this.now : 0
  }

  click() {
    this.input()
    if (this.env.reduced) {
      this.anim.play('wave', true)
      this.set('fidget', 'wave')
      return
    }
    const t = this.now
    this.clicks = [...this.clicks.filter((c) => t - c < 1.6), t]
    if (this.clicks.length >= 5) {
      this.clicks = []
      this.startDance('levelUp')
      return
    }
    if (this.state === 'dance') {
      this.danceQueue = Math.min(1, this.danceQueue + 1)
      return
    }
    if (this.grounded() || this.state === 'peek') {
      if (this.state === 'peek') this.leavePeek()
      this.startDance(pick(DANCES, this.lastDance))
    }
  }

  startDrag() {
    if (this.env.reduced) return
    this.input()
    this.dragStyle = this.dragStyle === 'collar' ? 'swing' : 'collar'
    this.drag = { theta: 0, omega: 0, lastVx: 0, hist: [{ x: this.pointer.x, y: this.pointer.y, t: this.now }] }
    this.surface = { kind: 'floor' }
    this.set('dragged', this.dragStyle)
    this.sound('grab')
    if (this.dragStyle === 'collar') this.anim.play('dangle', true)
    else this.anim.hold(`swing-${this.side()}`, 3)
  }

  endDrag() {
    if (this.state !== 'dragged') return
    const h = this.drag.hist
    let vx = 0, vy = 0
    if (h.length >= 2) {
      const a = h[0], b = h[h.length - 1]
      const dt = Math.max(0.016, b.t - a.t)
      vx = (b.x - a.x) / dt
      vy = (b.y - a.y) / dt
    }
    if (this.dragStyle === 'swing') {
      // let go from where his feet are while hanging
      const L = 16 * this.S
      this.x = this.pointer.x + Math.sin(this.drag.theta) * L
      this.y = this.pointer.y + Math.cos(this.drag.theta) * L + 40 * this.S
      vx += this.drag.omega * L * Math.cos(this.drag.theta)
    } else {
      this.y = this.pointer.y + 41 * this.S
    }
    this.vx = clamp(vx, -1400, 1400)
    this.vy = clamp(vy, -1400, 900)
    if (Math.abs(this.vx) > 20) this.dir = this.vx > 0 ? 1 : -1
    this.airTop = this.y
    this.set('thrown')
    this.sound('whoosh')
    this.anim.play(`tumble-${this.side()}`, true)
  }

  onRoute() {
    if (this.env.reduced) return
    this.catchUp('route')
  }

  /** dy > 0: page scrolled down (content moved up). */
  onScroll(dy: number, dt: number) {
    if (!dy) return
    this.input()
    const speed = dy / Math.max(dt, 0.008)
    if (this.env.reduced) return
    if (this.env.touch) {
      // lighter form on phones: a hop going down, a quick climb going up
      if (this.grounded() && this.state !== 'dance' && this.now - this.lastHop > 1.2) {
        this.lastHop = this.now
        if (dy > 0) this.hop()
        else {
          this.set('climb', 'touch')
          this.sub = 'touch'
          this.anim.play('climb', true)
        }
      }
      return
    }
    if (!this.grounded() || this.state === 'dance') return
    const vh = window.innerHeight
    if (dy > 0 && this.surface.kind === 'floor' && this.now - this.lastHop > 0.8) {
      // a platform rising past him: hop onto it
      const b = this.world.platformsInView().find((b) => {
        const t = this.boxTop(b)
        return t > this.y - 130 && t < this.y - 30 && this.x > this.boxLeft(b) + 12 && this.x < this.boxRight(b) - 12
      })
      if (b && Math.random() < 0.5) {
        this.lastHop = this.now
        this.jumpTo(b, this.x, 'parkour')
      }
    }
    if (dy < 0 && speed < -1100 && this.now - this.lastHop > 1) {
      // scrolling up fast: use a power to reach a platform higher up
      const b = this.findPlatform(0.2 * vh, 0.6 * vh)
      if (b) {
        this.lastHop = this.now
        this.usePower(b)
      }
    }
  }

  // ---------- actions ----------
  private startDance(name: string) {
    this.lastDance = name
    this.set('dance', name)
    this.anim.play(`dance-${name}`, true)
    this.danceEnd = name === 'levelUp' ? 1.9 : rand(1.5, 3)
    this.sound(name === 'levelUp' ? 'secret' : pick([...JINGLES]))
    if (name === 'levelUp') this.fx.burst(this.x, this.y - 24 * this.S, this.S, 20)
  }

  private startFidget() {
    const name = pick(FIDGETS, this.lastFidget)
    this.lastFidget = name
    this.nextFidget = rand(8, 15)
    if (name === 'lineDangle') {
      this.set('fidget', 'lineDangle')
      this.sub = 'shot'
      this.target = { box: null, x: this.x, rel: Math.max(12, this.y - 150 * this.S) }
      this.anim.hold(`swing-${this.side()}`, 0)
      this.sound('zip')
      return
    }
    this.set('fidget', name)
    this.anim.play(`fidget-${name}`, true)
  }

  private sleep() {
    this.set('sleep')
    this.sub = 'down'
    this.anim.hold(`jump-${this.side()}`, 0)
  }

  private wake() {
    this.sub = 'wake'
    this.subT = 0
    this.anim.play('wake', true)
    this.sound('pop')
  }

  private hop() {
    this.surfaceJump(-420, 0)
  }

  private surfaceJump(vy: number, vx: number) {
    this.vx = vx
    this.vy = vy
    this.airTop = this.y
    this.set('jump', 'hop')
    this.anim.play(`jump-${this.side()}`, true)
    this.sound('jump')
  }

  /** Ballistic jump onto a platform's top (or the floor when box is null). */
  jumpTo(box: Box | null, tx: number, kind: State = 'jump') {
    this.target = { box, x: tx, kind }
    this.dir = tx >= this.x ? 1 : -1
    this.set(kind === 'parkour' ? 'parkour' : 'jump', box ? 'to platform' : 'to floor')
    this.sub = 'crouch'
    this.anim.hold(`jump-${this.side()}`, 0)
  }

  private launch() {
    const box = this.target.box
    const ty = box ? this.boxTop(box) : this.floorY()
    const dx = this.target.x - this.x
    const dy = ty - this.y
    const T = clamp(0.42 + Math.abs(dx) / 1100 + Math.max(0, -dy) / 1600, 0.42, 0.85)
    this.vx = dx / T
    this.vy = (dy - 0.5 * G * T * T) / T
    this.airTop = this.y
    this.surface = { kind: 'floor' }
    this.anim.play(`jump-${this.side()}`, true)
    this.anim.i = 1
    this.fx.dust(this.x, this.y, this.S, 4)
    this.sound('jump')
  }

  private findPlatform(minTop: number, maxTop: number) {
    const list = this.world.platformsInView().filter((b) => {
      const t = this.boxTop(b)
      return t >= minTop && t <= maxTop && (this.surface.kind !== 'plat' || b !== this.surface.box) && this.boxRight(b) - this.boxLeft(b) > 60
    })
    list.sort((a, b) => Math.abs((this.boxLeft(a) + this.boxRight(a)) / 2 - this.x) - Math.abs((this.boxLeft(b) + this.boxRight(b)) / 2 - this.x))
    return list[0] ?? null
  }

  private landingX(b: Box, prefer: number) {
    const pad = 10 * this.S
    return clamp(prefer, this.boxLeft(b) + pad, this.boxRight(b) - pad)
  }

  private usePower(b: Box) {
    const kind = pick(['grapple', 'dash', 'double'])
    const tx = this.landingX(b, this.x)
    this.target = { box: b, x: tx, kind }
    this.dir = tx >= this.x ? 1 : -1
    this.set('power', kind)
    this.sub = kind
    this.airTop = this.y
    this.surface = { kind: 'floor' }
    if (kind === 'grapple') {
      this.anim.hold(`swing-${this.side()}`, 0)
      this.sound('zip')
    } else if (kind === 'dash') {
      this.anim.play(`run-${this.side()}`, true)
      this.sound('zip')
    } else {
      this.jumpTo(b, tx, 'power')
      this.state = 'power' // jumpTo left sub = 'crouch'; the second jump fires at the top
    }
  }

  private startClimb(b: Box) {
    // climb the side of the platform nearest to him
    const left = this.boxLeft(b), right = this.boxRight(b)
    const useLeft = Math.abs(this.x - left) < Math.abs(this.x - right)
    const edge = useLeft ? left : right
    const [lo, hi] = this.extents()
    // a very tall wall, or a side he can't walk to: use a power instead
    if (edge < lo - 20 || edge > hi + 20 || this.y - this.boxTop(b) > 0.5 * window.innerHeight) {
      this.usePower(b)
      return
    }
    this.target = { box: b, x: edge, side: useLeft ? 1 : -1 }
    this.set('climb', 'to edge')
    this.sub = 'toEdge'
  }

  private enterPeek(b: Box) {
    // Peek out of the card's picture (screenshot) area, never over its text or
    // buttons: the picture's bottom corner away from the badge (top left).
    // Measured once here, in page coordinates, not every frame.
    const media = b.el.querySelector('[class*="aspect-"], img') ?? b.el
    const r = media.getBoundingClientRect()
    this.peekRect = { left: r.left + window.scrollX, top: r.top + window.scrollY, right: r.right + window.scrollX, bottom: r.bottom + window.scrollY }
    this.target = { box: b, x: -1 }
    this.set('peek')
    this.sub = 'out'
    this.anim.play(`jump-${this.side()}`, true)
    this.fx.dust(this.x, this.y, this.S, 4)
    this.sound('jump')
  }

  private leavePeek() {
    const b = this.target.box
    if (b) this.y = Math.min(this.floorY(), b.bottom - window.scrollY)
    this.vx = 0
    this.vy = -200
    this.airTop = this.y
    this.surface = { kind: 'floor' }
    this.set('fall', 'leave peek')
    this.anim.play(`fall-${this.side()}`)
  }

  catchUp(why: string) {
    this.fx.burst(this.x, this.y - 24 * this.S, this.S)
    this.sound('teleport')
    this.set('catchUp', why)
    this.hidden = true
  }

  // ---------- main update ----------
  update(dt: number, now: number) {
    this.now = now
    this.stateT += dt
    this.subT += dt
    this.anim.update(dt)

    if (this.env.reduced) return this.updateReduced()

    switch (this.state) {
      case 'idle':
      case 'follow':
        this.updateGround(dt)
        break
      case 'fidget':
        this.updateFidget(dt)
        break
      case 'dance':
        this.updateDance(dt)
        break
      case 'land':
        this.ride()
        if (this.anim.name.startsWith('roll-')) this.slide(dt)
        if (this.anim.done) this.toIdle()
        break
      case 'sleep':
        this.updateSleep()
        break
      case 'jump':
      case 'parkour':
        if (this.sub === 'crouch') {
          this.ride()
          if (this.subT > 0.09) {
            this.sub = 'air'
            this.launch()
          }
        } else this.updateAir(dt)
        break
      case 'fall':
      case 'thrown':
        this.updateAir(dt)
        break
      case 'dragged':
        this.updateDrag(dt)
        break
      case 'peek':
        this.updatePeek()
        break
      case 'climb':
        this.updateClimb(dt)
        break
      case 'power':
        this.updatePower(dt)
        break
      case 'catchUp':
        if (this.stateT > 0.28) {
          this.hidden = false
          const p = this.pointer
          this.x = p.has && !this.env.touch ? clamp(p.x + 60, 30, window.innerWidth - 30) : window.innerWidth - 90
          this.y = this.floorY()
          this.surface = { kind: 'floor' }
          this.fx.burst(this.x, this.y - 24 * this.S, this.S)
          this.set('land', 'arrived')
          this.anim.play(`land-${this.side()}`, true)
        }
        break
    }

    // never lose him: if he ends up out of view, teleport back
    if (!['dragged', 'catchUp', 'peek', 'thrown', 'jump', 'parkour', 'power', 'fall'].includes(this.state)) {
      if (this.y < 10 || this.y > window.innerHeight + 20 || this.x < -40 || this.x > window.innerWidth + 40) this.catchUp('out of view')
    }
  }

  private updateReduced() {
    // still in the bottom corner, blinking (lens glint) only; click waves
    this.x = window.innerWidth - 48
    this.y = this.floorY()
    if (this.state === 'fidget') {
      if (this.anim.done) this.toIdle()
      return
    }
    if (this.anim.name === 'glint' && !this.anim.done) return
    if (this.now > this.glintAt) {
      this.glintAt = this.now + rand(4, 8)
      this.anim.play('glint', true)
      return
    }
    if (this.anim.name !== 'idle' || this.anim.done) this.anim.play('idle', true)
  }

  /** Keep his feet on the platform he's standing on as the page scrolls. */
  private ride() {
    if (this.surface.kind === 'plat' && !this.world.boxes.includes(this.surface.box)) {
      // the platform went away (page change, re-render): fall
      this.surface = { kind: 'floor' }
      this.vy = 0
      this.airTop = this.y
      this.set('fall', 'platform gone')
      return
    }
    this.y = this.groundY()
  }

  private slide(dt: number) {
    const tag = this.anim.tag
    const px = (tag.px ?? 0) * this.S
    this.x += (this.dir * px * dt * 1000) / 60
    const [lo, hi] = this.extents()
    if (this.surface.kind === 'plat' && (this.x < lo - 6 * this.S || this.x > hi + 6 * this.S)) this.walkOff()
    this.x = clamp(this.x, 10, window.innerWidth - 10)
  }

  private walkOff() {
    this.surface = { kind: 'floor' }
    this.vx = this.dir * 90
    this.vy = 0
    this.airTop = this.y
    this.set('fall', 'off the edge')
    this.anim.play(`fall-${this.side()}`)
  }

  private toIdle() {
    this.set('idle')
    this.anim.play('idle')
  }

  private updateGround(dt: number) {
    this.ride()
    if (this.state !== 'idle' && this.state !== 'follow') return
    const vh = window.innerHeight
    const p = this.pointer
    const S = this.S

    // scrolling pushed his platform out of the comfortable band
    if (this.surface.kind === 'plat') {
      const top = this.groundY()
      if (top < 0.16 * vh) {
        const b = this.findPlatform(0.4 * vh, 0.9 * vh)
        if (b) this.jumpTo(b, this.landingX(b, this.x), 'parkour')
        else this.walkOff()
        return
      }
      if (top > 0.88 * vh) {
        const b = this.findPlatform(0.25 * vh, 0.7 * vh)
        if (b) this.startClimb(b)
        else {
          this.surface = { kind: 'floor' }
          this.y = this.floorY()
        }
        return
      }
    }

    // where does he want to be?
    let tx = this.x
    const [lo, hi] = this.extents()
    if (this.env.touch) {
      if (this.now > this.wanderAt) {
        this.wanderAt = this.now + rand(4, 8)
        this.target.x = clamp(window.innerWidth - rand(40, 170), 30, window.innerWidth - 30)
      }
      tx = this.target.x || this.x
    } else if (p.has) {
      const offset = 56
      tx = p.x + (this.x < p.x ? -offset : offset)
      const below = p.y > this.y + 40
      if (!below) tx = clamp(tx, lo, hi)
      // the pointer rests over another platform: jump to it
      const rest = this.now - p.restSince
      if (rest > 0.35 && rest < 3) {
        const b = this.world.platformsInView(20).find((b) => {
          const t = this.boxTop(b)
          return p.x > this.boxLeft(b) && p.x < this.boxRight(b) && p.y > t - 150 && p.y < t + 12 && (this.surface.kind !== 'plat' || b !== this.surface.box)
        })
        if (b && Math.abs(this.boxTop(b) - this.y) < vh * 0.7) {
          this.jumpTo(b, this.landingX(b, p.x + (this.x < p.x ? -offset : offset)))
          return
        }
        // the pointer rests on a peek card
        const peek = this.world.boxes.find((b) => b.peek && p.x > this.boxLeft(b) && p.x < this.boxRight(b) && p.y > this.boxTop(b) && p.y < b.bottom - window.scrollY)
        if (peek && rest > 0.8) {
          this.enterPeek(peek)
          return
        }
      }
    }

    // hovering on him for a while: step aside so he isn't in the way
    if (this.hoverSince && this.now - this.hoverSince > 2) {
      this.hoverSince = 0
      this.target.x = clamp(this.x + (this.x > window.innerWidth / 2 ? -80 : 80), lo, hi)
      tx = this.target.x
    }

    const dist = tx - this.x
    // standing still, small cursor moves don't make him shuffle: he only sets
    // off when the target is 32 px away, then walks until he's within 6 px
    if (Math.abs(dist) > (this.state === 'follow' ? 6 : 32)) {
      const run = Math.abs(dist) > 220
      const dir = dist > 0 ? 1 : -1
      if (this.state === 'idle' || dir !== this.dir) this.fx.dust(this.x, this.y, S, 3)
      this.dir = dir
      if (this.state !== 'follow') this.set('follow')
      this.anim.play(`${run ? 'run' : this.env.touch ? 'casual' : 'walk'}-${this.side()}`)
      const step = (run ? RUN : WALK) * dt
      this.x += dir * Math.min(step, Math.abs(dist))
      if (this.surface.kind === 'plat' && (this.x < lo - 6 * S || this.x > hi + 6 * S)) {
        if (p.y > this.y + 40 || this.env.touch) this.walkOff()
        else this.x = clamp(this.x, lo, hi)
        return
      }
      // footsteps only while running (walking is silent), on contact frames,
      // never on the first frame of a run
      if (run && this.stateT > 0.2 && (this.anim.i === 0 || this.anim.i === 3) && this.anim.i !== this.stepFrame) this.sound('step', 150)
      this.stepFrame = this.anim.i
      if (run && Math.random() < dt * 6) this.fx.spawn('speed', this.x - dir * 20 * S, this.y - rand(8, 30) * S, { vx: -dir * 120, life: 0.2, size: S, color: '#D9DEE6' })
      return
    }

    // arrived
    if (this.state === 'follow') {
      if (this.anim.name.startsWith('run')) this.fx.dust(this.x, this.y, S, 3)
      this.set('idle')
    }
    const lookAt = p.has && !this.env.touch && this.now - p.movedAt < 1.5 && Math.abs(p.x - this.x) > 24
    if (lookAt) {
      this.dir = p.x > this.x ? 1 : -1
      this.anim.play(`stand-${this.side()}`)
    } else if (this.anim.name === 'glint' && !this.anim.done) {
      // let the glint finish
    } else if (this.now > this.glintAt && this.stateT > 2) {
      this.glintAt = this.now + rand(5, 9)
      this.anim.play('glint', true)
    } else if (this.anim.name !== 'idle' || this.anim.done) this.anim.play('idle')

    if (this.stateT > this.nextFidget) return this.startFidget()
    if (this.now - this.lastInput > 45) return this.sleep()
  }

  private updateFidget(dt: number) {
    this.ride()
    if (this.state !== 'fidget') return
    if (this.lastFidget === 'lineDangle' && this.anim.name.startsWith('swing')) {
      // grapple line to the ceiling: shoot, get pulled up, dangle, let go
      const top = this.target.rel ?? 12
      const S = this.S
      const hand = () => ({ x: this.x + (this.dir === 1 ? 8 : -8) * S, y: this.y - 41 * S })
      if (this.sub === 'shot') {
        this.line = { x1: hand().x, y1: hand().y, x2: hand().x, y2: top }
        if (this.subT > 0.2) {
          this.sub = 'up'
          this.subT = 0
          this.anim.hold(`swing-${this.side()}`, 3)
          this.airTop = this.y
          this.surface = { kind: 'floor' }
        }
      } else if (this.sub === 'up') {
        this.y -= 140 * dt
        this.line = { x1: hand().x, y1: hand().y, x2: hand().x, y2: top }
        if (this.subT > 0.3) {
          this.sub = 'hang'
          this.subT = 0
        }
      } else if (this.sub === 'hang') {
        this.line = { x1: hand().x, y1: hand().y, x2: hand().x, y2: top }
        this.tilt = Math.sin(this.subT * 4) * 0.08
        if (this.subT > 1) {
          this.vx = 0
          this.vy = 0
          this.set('fall', 'let go')
          this.anim.play(`fall-${this.side()}`)
        }
      }
      return
    }
    if (this.anim.done) this.toIdle()
  }

  private updateDance(dt: number) {
    this.ride()
    this.noteT -= dt
    if (this.noteT <= 0) {
      this.noteT = 0.4
      this.fx.spawn('note', this.x + rand(-18, 18) * this.S * 0.5, this.y - 48 * this.S, { vy: -45, vx: rand(-15, 15), life: 1.1, color: Math.random() < 0.5 ? '#D4364A' : '#EDCD80' })
    }
    if (this.stateT > this.danceEnd) {
      if (this.danceQueue > 0) {
        this.danceQueue--
        this.startDance(pick(DANCES, this.lastDance))
      } else this.toIdle()
    }
  }

  private updateSleep() {
    this.ride()
    const s = this.side()
    if (this.sub === 'down') {
      if (this.subT > 0.14 && this.anim.name !== `kneel-${s}`) this.anim.play(`kneel-${s}`, true)
      if (this.subT > 0.42) {
        this.sub = 'zzz'
        this.anim.play(`sleep-${s}`, true)
      }
    } else if (this.sub === 'wake') {
      this.offsetY = this.subT < 0.25 ? -Math.sin((this.subT / 0.25) * Math.PI) * 10 * this.S : 0
      if (this.anim.done) this.toIdle()
    }
  }

  private updateAir(dt: number) {
    const prevY = this.y
    this.vy += G * dt
    this.x += this.vx * dt
    this.y += this.vy * dt
    this.airTop = Math.min(this.airTop, this.y)
    const W = window.innerWidth
    if (this.x < 12 || this.x > W - 12) {
      this.x = clamp(this.x, 12, W - 12)
      this.vx = -this.vx * 0.5
      if (this.state === 'thrown') this.dir = this.vx > 0 ? 1 : -1
    }
    if (this.y < -60 && this.vy < 0) this.vy *= 0.5 // don't fly off the top

    // animation while airborne
    const s = this.side()
    if (this.state === 'thrown') this.anim.play(`tumble-${s}`)
    else if (this.state === 'power' && this.sub === 'double') {
      // second jump at the top of the first one
      if (this.subT > 0 && this.vy > -60 && !this.target.kind?.startsWith('done')) {
        this.target.kind = 'done'
        const box = this.target.box
        const ty = box ? this.boxTop(box) : this.floorY()
        if (ty < this.y + 10) {
          this.vy = -Math.sqrt(2 * G * Math.max(40, this.y - ty + 50))
          this.fx.ring(this.x, this.y, this.S)
          this.sound('jump')
        }
        this.anim.play(`tuck-${s}`, true)
      }
    } else if (this.anim.name.startsWith('jump') && !this.anim.done) {
      // takeoff frames
    } else if (Math.abs(this.vy) < 160) this.anim.play(`peak-${s}`)
    else if (this.vy > 0) this.anim.play(`fall-${s}`)

    if (this.vy <= 0) return
    // landing on a platform top we crossed this frame
    for (const b of this.world.platformsInView()) {
      const t = this.boxTop(b)
      if (prevY <= t + 1 && this.y >= t && this.x > this.boxLeft(b) + 4 && this.x < this.boxRight(b) - 4) {
        if (this.state === 'thrown' || this.state === 'fall' || b === this.target.box || this.vy > 300) return this.landOn({ kind: 'plat', box: b })
      }
    }
    if (this.y >= this.floorY()) this.landOn({ kind: 'floor' })
  }

  private landOn(surface: Surface) {
    const drop = this.y - this.airTop
    this.surface = surface
    this.y = this.groundY()
    const fast = Math.abs(this.vx) > 260
    this.dir = this.vx > 20 ? 1 : this.vx < -20 ? -1 : this.dir
    const s = this.side()
    this.target = { box: null, x: 0 }
    this.set('land')
    if (fast) {
      this.anim.play(`roll-${s}`, true)
      this.fx.dust(this.x, this.y, this.S, 4)
    } else if (drop > 2 * 49 * this.S) {
      this.anim.play(`hardLand-${s}`, true)
    } else {
      this.anim.play(`land-${s}`, true)
      this.fx.dust(this.x, this.y, this.S, 4)
    }
    this.vx = 0
    this.vy = 0
    this.sound('land')
  }

  private updateDrag(dt: number) {
    const p = this.pointer
    if (this.dragStyle === 'collar') {
      this.x = p.x
      this.y = p.y
      if (Math.random() < dt * 0.8) this.fx.spawn('sweat', this.x + 12 * this.S, this.y + 4 * this.S, { vy: 20, g: 200, life: 0.6, size: this.S, color: '#9ED0F0' })
      return
    }
    // pendulum hanging from the pointer, driven by how the pointer moves
    const d = this.drag
    const h = d.hist
    let vx = 0
    if (h.length >= 2) vx = (h[h.length - 1].x - h[h.length - 2].x) / Math.max(0.008, h[h.length - 1].t - h[h.length - 2].t)
    const ax = (vx - d.lastVx) / Math.max(dt, 0.008)
    d.lastVx = vx
    const L = 60
    const alpha = -(G / L) * Math.sin(d.theta) - (clamp(ax, -20000, 20000) / L) * Math.cos(d.theta) * 0.35 - 2.2 * d.omega
    d.omega += alpha * dt
    d.theta = clamp(d.theta + d.omega * dt, -2.2, 2.2)
    if (Math.abs(vx) > 30) this.dir = vx > 0 ? 1 : -1
    const L2 = 16 * this.S
    const hx = p.x + Math.sin(d.theta) * L2
    const hy = p.y + Math.cos(d.theta) * L2
    this.pin = 'hand'
    this.x = hx
    this.y = hy
    this.tilt = -d.theta
    this.line = { x1: p.x, y1: p.y, x2: hx, y2: hy }
    this.anim.hold(`swing-${this.side()}`, Math.abs(d.omega) > 3 ? 4 : 3)
  }

  private updatePeek() {
    const b = this.target.box!
    const S = this.S
    const m = this.peekRect
    const left = m.left - window.scrollX, right = m.right - window.scrollX
    const top = m.top - window.scrollY, bottom = m.bottom - window.scrollY
    const p = this.pointer
    const inside = p.x > this.boxLeft(b) && p.x < this.boxRight(b) && p.y > this.boxTop(b) && p.y < b.bottom - window.scrollY
    if (this.sub === 'out') {
      // hop up and out of sight, then pop up in the card's corner
      this.offsetY -= 900 * (1 / 60)
      if (this.subT > 0.16) {
        this.sub = 'rise'
        this.subT = 0
      }
      return
    }
    if (!this.world.boxes.includes(b) || bottom < 60 || bottom > window.innerHeight) return this.leavePeek()
    this.x = this.target.x === 1 ? left + 22 * S : right - 22 * S
    this.y = bottom - 1 * S
    this.clip = { left, top, right, bottom }
    if (this.sub === 'rise') {
      this.offsetY = Math.max(0, 30 * S * (1 - this.subT / 0.2))
      if (this.subT > 0.2) {
        this.sub = 'stare'
        this.subT = 0
        this.blinkAt = this.now + rand(2, 4)
      }
    }
    // eyes follow the pointer; blink now and then
    let i = 0
    if (p.x < this.x - 30) i = 1
    else if (p.x > this.x + 30) i = 2
    if (this.now > this.blinkAt) {
      i = 3
      if (this.now > this.blinkAt + 0.12) this.blinkAt = this.now + rand(2, 5)
    }
    this.anim.hold('peek', i)
    if (inside) this.subT = Math.min(this.subT, 0.3)
    if (this.sub === 'stare' && !inside && this.subT > 0.5) this.leavePeek()
  }

  private updateClimb(dt: number) {
    const S = this.S
    if (this.sub === 'touch') {
      if (this.stateT > 0.6) this.toIdle()
      return
    }
    const b = this.target.box
    if (!b || !this.world.boxes.includes(b)) return this.walkOff()
    const side = this.target.side ?? 1 // 1: climbing the left side (facing right)
    const top = this.boxTop(b)
    if (this.sub === 'toEdge') {
      this.ride()
      const tx = this.target.x - side * 2 * S
      const dist = tx - this.x
      this.dir = side as 1 | -1
      if (Math.abs(dist) > 4) {
        this.x += Math.sign(dist) * Math.min(RUN * dt, Math.abs(dist))
        this.anim.play(`run-${dist > 0 ? 'r' : 'l'}`)
        return
      }
      this.sub = 'up'
      this.target.rel = this.y - top
      this.x = this.target.x
      this.surface = { kind: 'floor' }
    }
    if (this.sub === 'up') {
      this.anim.play(`climbSide-${this.side()}`)
      this.target.rel = (this.target.rel ?? 0) - 190 * dt
      this.x = this.target.x
      this.y = top + this.target.rel
      if (this.y - 38 * S <= top) {
        this.sub = 'mantle'
        this.anim.play(`mantle-${this.side()}`, true)
      }
      if (this.y > window.innerHeight + 40) this.catchUp('climb lost')
      return
    }
    if (this.sub === 'mantle') {
      const f = this.anim.frame
      this.x = this.target.x
      this.y = top + ((f.ay - (f.hy ?? f.ay)) * S)
      if (this.anim.done) {
        this.surface = { kind: 'plat', box: b }
        this.x = this.landingX(b, this.target.x + side * 14 * S)
        this.y = top
        this.set('land', 'climbed up')
        this.anim.play(`land-${this.side()}`, true)
      }
    }
  }

  private updatePower(dt: number) {
    const b = this.target.box
    const S = this.S
    if (!b) return this.walkOff()
    const tx = this.target.x
    const ty = this.boxTop(b)
    if (this.sub === 'double' || this.sub === 'crouch' || this.sub === 'air') {
      // double jump runs on the jump code
      if (this.sub === 'crouch') {
        if (this.subT > 0.09) {
          this.launch()
          this.sub = 'double'
          this.subT = 0
        }
        return
      }
      return this.updateAir(dt)
    }
    if (this.sub === 'dash') {
      // a quick blink-dash leaving afterimages
      const T = 0.2
      const k = Math.min(1, this.subT / T)
      const sx = this.x, sy = this.y
      this.x = this.x + (tx - this.x) * Math.min(1, dt * 14)
      this.y = this.y + (ty - this.y) * Math.min(1, dt * 14)
      if (Math.hypot(this.x - sx, this.y - sy) > 2) this.fx.spawn('after', sx, sy, { life: 0.25, frame: this.anim.frame })
      this.alpha = k < 1 ? (Math.floor(this.subT * 30) % 2 ? 0.4 : 1) : 1
      if (k >= 1 || Math.hypot(tx - this.x, ty - this.y) < 3) {
        this.alpha = 1
        this.x = tx
        this.y = ty
        this.vx = this.dir * 120
        this.vy = 50
        this.airTop = this.y - 30
        this.landOn({ kind: 'plat', box: b })
      }
      return
    }
    if (this.sub === 'grapple') {
      // shoot, tug, zip up the line, let go at the top and land
      const handOff = { x: (this.dir === 1 ? 8 : -8) * S, y: -41 * S }
      const ax = tx + this.dir * 20 * S, ay = ty
      if (this.subT < 0.12) {
        this.line = { x1: this.x + handOff.x, y1: this.y + handOff.y, x2: ax, y2: ay }
        return
      }
      const k = Math.min(1, (this.subT - 0.12) / 0.38)
      if (!this.target.rel) this.target.rel = this.y
      const startY = this.target.rel
      const e = k * k * (3 - 2 * k)
      this.x += (tx - this.x) * Math.min(1, dt * 8)
      this.y = startY + (ty - startY) * e
      this.anim.hold(`swing-${this.side()}`, k < 0.2 ? 1 : k < 0.75 ? 3 : 4)
      this.line = { x1: this.x + handOff.x, y1: this.y + handOff.y, x2: ax, y2: ay }
      this.tilt = Math.atan2(ax - (this.x + handOff.x), (this.y + handOff.y) - ay) * 0.5
      if (k >= 1) {
        this.line = null
        this.vx = this.dir * 80
        this.vy = -300
        this.y = ty - 2
        this.airTop = this.y
        this.state = 'jump'
        this.sub = 'air'
        this.tilt = 0
        this.anim.hold(`swing-${this.side()}`, 6)
      }
    }
  }
}
