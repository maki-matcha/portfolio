// Maki's sounds: tiny original 8-bit blips made on the fly with the Web Audio
// API (square/triangle waves and noise, sfxr-style). Nothing is taken from any
// game, and there are no audio files to download.
// Audio starts only after the visitor's first click or drag (browser rule).

type Note = { f: number; f2?: number; d: number; wave?: OscillatorType | 'noise'; at?: number; v?: number }

const SOUNDS: Record<string, Note[]> = {
  step: [{ f: 150, f2: 110, d: 0.025, wave: 'triangle', v: 0.2 }], // a soft pat, not a tick
  jump: [{ f: 260, f2: 620, d: 0.12, wave: 'square', v: 0.5 }],
  land: [{ f: 140, f2: 60, d: 0.08, wave: 'triangle' }, { f: 0, d: 0.05, wave: 'noise', v: 0.3 }],
  pop: [{ f: 520, f2: 880, d: 0.06, wave: 'square', v: 0.5 }],
  grab: [{ f: 300, f2: 200, d: 0.07, wave: 'square', v: 0.4 }],
  whoosh: [{ f: 0, d: 0.22, wave: 'noise', v: 0.35 }],
  zip: [{ f: 400, f2: 1400, d: 0.18, wave: 'sawtooth', v: 0.3 }],
  teleport: [{ f: 1200, f2: 200, d: 0.25, wave: 'square', v: 0.3 }, { f: 300, f2: 1500, d: 0.2, wave: 'square', at: 0.12, v: 0.25 }],
  click: [{ f: 0, d: 0.02, wave: 'noise', v: 0.5 }],
  snore: [{ f: 90, f2: 70, d: 0.5, wave: 'triangle', v: 0.35 }],
  jingle: [523, 659, 784, 1047].map((f, i) => ({ f, d: 0.09, wave: 'square' as const, at: i * 0.1, v: 0.35 })),
  jingle2: [392, 494, 587, 494, 784].map((f, i) => ({ f, d: 0.08, wave: 'square' as const, at: i * 0.09, v: 0.35 })),
  jingle3: [659, 587, 523, 587, 659, 659].map((f, i) => ({ f, d: 0.08, wave: 'triangle' as const, at: i * 0.1, v: 0.5 })),
  secret: [523, 659, 784, 1047, 784, 1047, 1319].map((f, i) => ({ f, d: 0.1, wave: 'square' as const, at: i * 0.08, v: 0.35 })),
}
export type SoundName = keyof typeof SOUNDS

export class Sfx {
  private ctx: AudioContext | null = null
  private noise: AudioBuffer | null = null
  private last: Record<string, number> = {}
  enabled = true
  volume = 0.18

  /** Call from a click/drag handler: browsers allow audio only after that. */
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume()
      return
    }
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) return
    this.ctx = new AC()
    const len = Math.floor(this.ctx.sampleRate * 0.3)
    this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate)
    const data = this.noise.getChannelData(0)
    // stepped noise sounds more 8-bit than white noise
    let v = 0
    for (let i = 0; i < len; i++) {
      if (i % 6 === 0) v = Math.random() * 2 - 1
      data[i] = v
    }
  }

  play(name: SoundName, minGapMs = 0) {
    const ctx = this.ctx
    if (!this.enabled || !ctx || ctx.state !== 'running') return
    const now = performance.now()
    if (minGapMs && now - (this.last[name] ?? 0) < minGapMs) return
    this.last[name] = now
    const pitch = 0.94 + Math.random() * 0.12 // slight variation so repeats don't grate
    const t0 = ctx.currentTime
    for (const n of SOUNDS[name]) {
      const t = t0 + (n.at ?? 0)
      const gain = ctx.createGain()
      const peak = this.volume * (n.v ?? 1)
      gain.gain.setValueAtTime(peak, t)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + n.d)
      gain.connect(ctx.destination)
      if (n.wave === 'noise') {
        const src = ctx.createBufferSource()
        src.buffer = this.noise
        src.playbackRate.value = pitch
        src.connect(gain)
        src.start(t)
        src.stop(t + n.d)
      } else {
        const osc = ctx.createOscillator()
        osc.type = n.wave ?? 'square'
        osc.frequency.setValueAtTime(n.f * pitch, t)
        if (n.f2) osc.frequency.exponentialRampToValueAtTime(n.f2 * pitch, t + n.d)
        osc.connect(gain)
        osc.start(t)
        osc.stop(t + n.d + 0.02)
      }
    }
  }

  dispose() {
    void this.ctx?.close()
    this.ctx = null
  }
}
