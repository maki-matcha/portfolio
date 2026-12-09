import type { DemoMeta } from '../content/demos'
import { paletteVars } from '../demos/palettes'
import shopHero from '../assets/demos/shop/hero.webp'
import bookingHero from '../assets/demos/booking/hero.webp'
import coffeeHero from '../assets/demos/coffee/hero.webp'
import restaurantHero from '../assets/demos/restaurant/hero.webp'

export const demoHeroes: Record<DemoMeta['slug'], string> = {
  shop: shopHero,
  booking: bookingHero,
  coffee: coffeeHero,
  restaurant: restaurantHero,
}

/** A miniature "screenshot" of a demo, drawn in the demo's own palette and typeface. */
export function DemoThumb({ demo }: { demo: DemoMeta }) {
  const p = demo.swatch
  return (
    <div className="relative flex size-full flex-col" style={{ ...paletteVars(p), background: p.bg, fontFamily: p.font, color: p.fg }} aria-hidden="true">
      <div className="flex h-[14%] items-center justify-between px-[5%]" style={{ background: p.surface, borderBottom: `1px solid ${p.line}` }}>
        <span className="text-[clamp(10px,1.4vw,14px)] font-bold">{demo.brand}</span>
        <span className="flex gap-[6px]">
          {[0, 1, 2].map((i) => (
            <span key={i} className="block h-[4px] w-[22px] rounded-full" style={{ background: p.line }} />
          ))}
        </span>
      </div>
      <div className="relative flex-1 overflow-hidden">
        <img src={demoHeroes[demo.slug]} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, rgba(0,0,0,.72) 0%, rgba(0,0,0,.35) 60%, rgba(0,0,0,.25) 100%)' }} />
        <div className="absolute bottom-[12%] left-[6%] max-w-[70%] text-white" style={{ textShadow: '0 1px 8px rgba(0,0,0,.4)' }}>
          <p className="text-[clamp(14px,2.2vw,24px)] leading-tight font-bold">{demo.brand}</p>
          <span className="mt-2 inline-block rounded-[var(--d-radius)] px-3 py-1 text-[11px] font-bold" style={{ background: p.primary, color: p.onPrimary }}>
            {demo.type}
          </span>
        </div>
      </div>
    </div>
  )
}
