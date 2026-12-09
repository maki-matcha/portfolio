import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { LuArrowLeft, LuCheck, LuMail } from 'react-icons/lu'
import { Button } from '@chakra-ui/react'
import { PrevNextBar } from '../components/PrevNextBar'
import { Seo } from '../components/Seo'
import { ButtonLink, SectionTitle, Sparkle } from '../components/ui'
import { demos, type DemoMeta } from '../content/demos'
import { profile } from '../content/profile'
import { credits } from './credits'
import { paletteVars } from './palettes'
import { demoHeroes } from '../components/DemoThumb'

/**
 * Wraps every demo: slim portfolio-themed bar on top, the demo itself in its own palette/typeface,
 * then the portfolio-themed "What you'd get" + CTA, the demo footer note, and Previous / Next.
 */
export function DemoShell({ slug, children, getList }: { slug: DemoMeta['slug']; children: ReactNode; getList: string[] }) {
  const demo = demos.find((d) => d.slug === slug)!
  const subject = encodeURIComponent(`I want a site like the ${demo.brand} demo`)
  return (
    <>
      <Seo title={`${demo.brand} — ${demo.type} demo`} description={`${demo.pitch} A demo site by ${profile.fullName}.`} image={demoHeroes[slug]} path={demo.path} />

      {/* Portfolio bar */}
      <div className="sticky top-0 z-50 bg-ink text-ivory" style={{ fontFamily: 'var(--chakra-fonts-body)' }}>
        <div className="wrap flex h-11 items-center justify-between gap-x-4 text-[14px]">
          <span className="inline-flex min-w-0 items-center gap-2 whitespace-nowrap">
            <Sparkle size={12} /> Demo by <strong className="font-semibold"><span className="sm:hidden">{profile.firstName}</span><span className="hidden sm:inline">{profile.fullName}</span></strong>
          </span>
          <Link to="/demos" className="inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap font-semibold underline-offset-4 hover:underline">
            <LuArrowLeft aria-hidden="true" /> <span className="sm:hidden">Portfolio</span><span className="hidden sm:inline">Back to portfolio</span>
          </Link>
        </div>
      </div>

      {/* The demo site */}
      <div style={{ ...paletteVars(demo.swatch), background: 'var(--d-bg)', color: 'var(--d-fg)', fontFamily: 'var(--d-font)' }} className="demo-root">
        {children}
        <footer className="border-t" style={{ borderColor: 'var(--d-line)', background: 'var(--d-surface)' }}>
          <div className="wrap grid grid-cols-1 gap-3 py-8 text-[14px] md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]" style={{ color: 'var(--d-muted)' }}>
            <div>
              <p className="text-[18px] font-bold" style={{ color: 'var(--d-fg)' }}>
                {demo.brand}
              </p>
              <p className="mt-1 font-semibold" style={{ color: 'var(--d-fg)' }}>
                Demo site, not a real business.
              </p>
              <p>Prices, staff, addresses and orders are made up. Nothing is charged or sent.</p>
            </div>
            <p>
              Photos from <a className="underline underline-offset-2" href="https://unsplash.com" target="_blank" rel="noopener noreferrer">Unsplash</a> by{' '}
              {credits[slug].join(', ')}.
            </p>
          </div>
        </footer>
      </div>

      {/* Back in portfolio theme */}
      <section aria-labelledby="get" className="bg-ivory text-ink" style={{ fontFamily: 'var(--chakra-fonts-body)' }}>
        <div className="wrap section-y grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center">
          <div>
            <SectionTitle id="get" size="lg" sparkle>
              What you’d get
            </SectionTitle>
            <ul className="mt-6 space-y-3">
              {getList.map((g) => (
                <li key={g} className="flex items-start gap-3 text-[16px]">
                  <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full border border-ink/80">
                    <LuCheck aria-hidden="true" size={14} />
                  </span>
                  {g}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-md bg-blue-500 p-7 text-ivory md:p-9">
            <p className="display text-[40px] leading-none md:text-[56px]">Want one like this?</p>
            <p className="mt-3 text-ivory">I can build a site like {demo.brand} for your business, with your own brand, photos and content.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink to="/contact" variant="onBlue" arrow>
                Let’s talk
              </ButtonLink>
              <Button asChild variant="onBlueOutline">
                <a href={`mailto:${profile.email}?subject=${subject}`}>
                  <LuMail aria-hidden="true" /> Email me
                </a>
              </Button>
            </div>
          </div>
        </div>
        <PrevNextBar current={demo.path} back={{ to: '/demos', label: 'Back to all demos' }} />
      </section>
    </>
  )
}

/** Shared formatters for demos. */
export const peso = (n: number) => `₱${n.toLocaleString('en-PH', { maximumFractionDigits: 0 })}`

/** Generates a short readable code like HB-7K3Q9 (no 0/O/1/I). */
export function makeCode(prefix: string) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let s = ''
  for (let i = 0; i < 5; i++) s += chars[Math.floor(Math.random() * chars.length)]
  return `${prefix}-${s}`
}
