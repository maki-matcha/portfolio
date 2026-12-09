import { motion, useReducedMotion } from 'motion/react'
import { LuDownload, LuGlobe } from 'react-icons/lu'
import cutoutWebp from '../../assets/me-cutout.webp'
import cutoutPng from '../../assets/me-cutout.png'
import { profile } from '../../content/profile'
import { EASE } from '../motion'
import { ButtonLink, Label, Sparkle } from '../ui'
import { StatList } from './StatList'

const WORD = 'PORTFOLIO'.split('')

/**
 * Poster hero: giant blue "PORTFOLIO" behind the cut-out portrait, name on the left,
 * statement + stats on the right. Intro: letters rise behind a mask → portrait fades up →
 * greeting + name → right column. Phones stack name → portrait → stats.
 */
export function Hero() {
  const reduce = useReducedMotion()
  const rise = (i: number) => ({
    initial: { y: reduce ? 0 : '105%', opacity: reduce ? 0 : 1 },
    animate: { y: 0, opacity: 1 },
    transition: { duration: 0.8, ease: EASE, delay: 0.05 + i * 0.05 },
  })
  const fadeUp = (delay: number, y = 16) => ({
    initial: { opacity: 0, y: reduce ? 0 : y },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, ease: EASE, delay: reduce ? 0 : delay },
  })

  return (
    <section aria-labelledby="hero-name" className="wrap pt-5 md:pt-6">
      {/* Top strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
        <Label className="text-ink">{profile.topLabel}</Label>
        <Label className="inline-flex items-center gap-2 text-ink">
          {profile.availability} <Sparkle size={14} />
        </Label>
      </div>

      <div className="relative border-b border-ink @container">
        {/* Giant word — decorative */}
        <div aria-hidden="true" className="pointer-events-none flex select-none justify-between pt-3 md:pt-4">
          {WORD.map((ch, i) => (
            <span key={i} className="inline-block overflow-hidden leading-[0.86]">
              <motion.span {...rise(i)} className="display inline-block text-[21.6cqw] leading-[0.86] text-blue-500">
                {ch}
              </motion.span>
            </span>
          ))}
        </div>

        {/* Portrait in front of the word */}
        <motion.div
          {...fadeUp(0.55, 28)}
          className="relative z-10 -mt-[12cqw] flex justify-center lg:absolute lg:inset-x-0 lg:bottom-0 lg:mt-0"
        >
          <picture>
            <source srcSet={cutoutWebp} type="image/webp" />
            <img
              src={cutoutPng}
              alt={`Portrait of ${profile.fullName}`}
              width={720}
              height={656}
              fetchPriority="high"
              className="block h-auto w-[min(88vw,520px)] lg:w-[min(47cqw,580px)]"
            />
          </picture>
        </motion.div>

        {/* Columns */}
        <div className="relative z-20 grid grid-cols-1 gap-10 border-t border-ink pt-8 lg:mt-[-2cqw] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)_minmax(0,0.8fr)] lg:border-t-0 lg:pt-0 lg:pb-10">
          <div className="lg:pt-[3cqw]">
            <motion.p {...fadeUp(0.85)} className="font-script text-[44px] leading-none text-orange-700 md:text-[52px]">
              Hello, I’m
            </motion.p>
            <motion.h1 {...fadeUp(0.92)} id="hero-name" className="display mt-1 text-[clamp(48px,11vw,68px)] leading-[0.92] whitespace-nowrap text-ink lg:text-[clamp(52px,4.9vw,68px)]">
              {profile.nameLines[0]}
              <br />
              {profile.nameLines[1]}
            </motion.h1>
            <motion.p {...fadeUp(1)} className="label-caps mt-4 text-[13px] text-blue-600">
              {profile.role} &amp; full-stack freelancer
            </motion.p>
            <motion.p {...fadeUp(1.05)} className="mt-4 max-w-[44ch] text-[16px] text-muted">
              {profile.heroBio}
            </motion.p>
            <motion.p {...fadeUp(1.1)} className="label-caps mt-5 inline-flex items-center gap-2 text-ink">
              <LuGlobe aria-hidden="true" size={16} /> Available worldwide
            </motion.p>
            <motion.div {...fadeUp(1.15)} className="mt-6 flex flex-wrap gap-3">
              <ButtonLink to="/work" size="lg" arrow>
                View my work
              </ButtonLink>
              <ButtonLink to={profile.resumeUrl} download variant="secondary" size="md" alignSelf="center">
                <LuDownload aria-hidden="true" /> Download resume
              </ButtonLink>
            </motion.div>
          </div>

          <div aria-hidden="true" className="hidden lg:block" />

          <motion.div {...fadeUp(1.2)} className="lg:pt-[2cqw]">
            <div className="flex items-start gap-3 lg:ml-auto lg:max-w-[280px]">
              <span className="mt-1 inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-ink/80 bg-ivory">
                <Sparkle size={16} spin />
              </span>
              <p className="text-[17px] leading-snug font-medium text-ink">{profile.heroLine}</p>
            </div>
            <StatList className="mt-8 bg-ivory lg:ml-auto lg:max-w-[280px]" />
          </motion.div>
        </div>
      </div>
    </section>
  )
}
