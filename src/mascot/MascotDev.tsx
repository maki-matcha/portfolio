// Dev-only page (/dev/mascot): plays every animation side by side, with scale
// and background toggles. Not included in production builds.
import { useEffect, useRef, useState } from 'react'
import { atlas, loadSheet, Player } from './engine/atlas'

const BGS = {
  ivory: '#FAF6EE',
  blue: '#2C3FE0',
  checker: 'repeating-conic-gradient(#ddd 0 25%, #fff 0 50%) 0 0 / 16px 16px',
}

function Cell({ name, sheet, scale }: { name: string; sheet: HTMLImageElement; scale: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!
    const ctx = c.getContext('2d')!
    const p = new Player()
    p.play(name, true)
    let raf = 0
    let last = performance.now()
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick)
      p.update(Math.min(0.05, (t - last) / 1000))
      last = t
      if (p.done) p.play(name, true)
      const f = p.frame
      const [sx, sy, w, h] = f.r
      ctx.clearRect(0, 0, c.width, c.height)
      ctx.imageSmoothingEnabled = false
      // feet anchor at the bottom centre of the cell
      ctx.drawImage(sheet, sx, sy, w, h, (32 - f.ax) * scale, (56 - f.ay) * scale, w * scale, h * scale)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [name, sheet, scale])
  return <canvas ref={ref} width={64 * scale} height={60 * scale} />
}

export default function MascotDev() {
  const [sheet, setSheet] = useState<HTMLImageElement | null>(null)
  const [scale, setScale] = useState(2)
  const [bg, setBg] = useState<keyof typeof BGS>('ivory')
  useEffect(() => {
    void loadSheet().then(setSheet)
  }, [])
  const btn = 'inline-flex h-10 items-center rounded-full border border-ink px-4 text-[15px] font-bold'
  return (
    <main className="wrap section-y">
      <h1 className="display text-[40px]">Maki animations</h1>
      <div className="mt-4 flex flex-wrap gap-2">
        {[1, 2, 3, 4, 6, 8].map((s) => (
          <button key={s} type="button" className={`${btn} ${s === scale ? 'bg-ink text-white' : ''}`} onClick={() => setScale(s)}>
            {s}×
          </button>
        ))}
        {(Object.keys(BGS) as (keyof typeof BGS)[]).map((b) => (
          <button key={b} type="button" className={`${btn} ${b === bg ? 'bg-ink text-white' : ''}`} onClick={() => setBg(b)}>
            {b}
          </button>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        {sheet &&
          Object.keys(atlas.tags).map((name) => (
            <figure key={name} className="rounded-md border border-line p-2" style={{ background: BGS[bg] }}>
              <Cell name={name} sheet={sheet} scale={scale} />
              <figcaption className="mt-1 text-[12px] font-semibold" style={{ color: bg === 'blue' ? '#fff' : undefined }}>
                {name}
              </figcaption>
            </figure>
          ))}
      </div>
    </main>
  )
}
