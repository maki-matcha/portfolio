// The sprite sheet and its atlas, made by scripts/build-mascot.mjs.
import atlasJson from '../assets/maki-atlas.json'
import sheetUrl from '../assets/maki-sheet.png'

export type Frame = {
  r: [number, number, number, number] // x, y, w, h in the sheet
  ms: number
  ax: number // anchor: the point that sits on the ground (feet), in frame pixels
  ay: number
  hx?: number // hand pivot (grapple line, ledge)
  hy?: number
  fx?: string // particle cue when the frame starts
}
export type Tag = { frames: Frame[]; loop?: boolean; px?: number }

export const atlas = atlasJson as unknown as { image: string; tags: Record<string, Tag> }

export function loadSheet(): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = sheetUrl
  })
}

/** Plays one tag at a time and reports frame cues. */
export class Player {
  name = 'idle'
  tag: Tag = atlas.tags.idle
  i = 0
  t = 0
  done = false
  speed = 1
  onFrame?: (f: Frame, i: number) => void

  play(name: string, restart = false) {
    if (name === this.name && !restart && !this.done) return
    const tag = atlas.tags[name]
    if (!tag) throw new Error(`No animation "${name}"`)
    this.name = name
    this.tag = tag
    this.i = 0
    this.t = 0
    this.done = false
    this.onFrame?.(this.frame, 0)
  }

  /** Jump to a frame and hold it (for poses driven by code). */
  hold(name: string, i: number) {
    this.play(name)
    this.i = Math.min(i, this.tag.frames.length - 1)
    this.t = 0
  }

  get frame() {
    return this.tag.frames[this.i]
  }

  update(dt: number) {
    if (this.done) return
    this.t += dt * 1000 * this.speed
    while (this.t >= this.frame.ms) {
      this.t -= this.frame.ms
      if (this.i + 1 < this.tag.frames.length) this.i++
      else if (this.tag.loop) this.i = 0
      else {
        this.done = true
        return
      }
      this.onFrame?.(this.frame, this.i)
    }
  }
}
