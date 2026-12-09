import { Box, Button, type ButtonProps } from '@chakra-ui/react'
import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'
import type { IconType } from 'react-icons'
import { LuArrowRight } from 'react-icons/lu'
import { Link } from 'react-router-dom'
import { EASE } from './motion'

/** ✦ four-point sparkle in orange. `spin` rotates slowly (off for reduced motion). */
export function Sparkle({ size = 18, spin = false, className = '' }: { size?: number; spin?: boolean; className?: string }) {
  const reduce = useReducedMotion()
  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={`inline-block shrink-0 text-orange-500 ${className}`}
      animate={spin && !reduce ? { rotate: 360 } : undefined}
      transition={spin ? { repeat: Infinity, ease: 'linear', duration: 14 } : undefined}
    >
      <path fill="currentColor" d="M12 0c.6 5.6 2.9 9.2 6.9 10.8 1.6.6 3.3 1 5.1 1.2-5.6.6-9.2 2.9-10.8 6.9-.6 1.6-1 3.3-1.2 5.1-.6-5.6-2.9-9.2-6.9-10.8C3.5 12.6 1.8 12.2 0 12c5.6-.6 9.2-2.9 10.8-6.9C11.4 3.5 11.8 1.8 12 0Z" />
    </motion.svg>
  )
}

export const Arrow = ({ size = 18 }: { size?: number }) => <LuArrowRight className="btn-arrow" size={size} aria-hidden="true" />

/** Router link styled as a Chakra button. Arrow slides right on hover (in the recipe). */
export function ButtonLink({
  to,
  children,
  arrow = false,
  external = false,
  download = false,
  ...props
}: ButtonProps & { to: string; arrow?: boolean; external?: boolean; download?: boolean }) {
  const inner = (
    <>
      {children}
      {arrow && <Arrow />}
    </>
  )
  return (
    <Button asChild {...props}>
      {external || download ? (
        <a href={to} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...(download ? { download: '' } : {})}>
          {inner}
        </a>
      ) : (
        <Link to={to}>{inner}</Link>
      )}
    </Button>
  )
}

/** Section heading in Anton that slides up slightly as it enters. */
export function SectionTitle({
  children,
  as: Tag = 'h2',
  sparkle = false,
  right,
  size = 'md',
  id,
}: {
  children: ReactNode
  as?: 'h1' | 'h2' | 'h3'
  sparkle?: boolean
  right?: ReactNode
  size?: 'md' | 'lg' | 'xl'
  id?: string
}) {
  const reduce = useReducedMotion()
  const sizes = {
    md: 'text-[32px] md:text-[44px]',
    lg: 'text-[44px] md:text-[72px]',
    xl: 'text-[56px] md:text-[104px]',
  }
  return (
    <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
      <motion.div
        className="flex items-start gap-3"
        initial={{ opacity: 0, y: reduce ? 0 : 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <Tag id={id} className={`display text-ink ${sizes[size]}`}>
          {children}
        </Tag>
        {sparkle && <Sparkle size={size === 'md' ? 18 : 26} className="mt-1" />}
      </motion.div>
      {right && (
        <>
          <span aria-hidden="true" className="hairline mb-3 hidden h-0 min-w-8 flex-1 border-t md:block" />
          <div className="mb-1">{right}</div>
        </>
      )}
    </div>
  )
}

export const Hairline = ({ className = '' }: { className?: string }) => <hr className={`hairline m-0 border-0 border-t ${className}`} />

/** Small uppercase label with wide tracking. */
export const Label = ({ children, className = '', as: Tag = 'p' }: { children: ReactNode; className?: string; as?: 'p' | 'span' | 'h3' }) => (
  <Tag className={`label-caps ${className}`}>{children}</Tag>
)

/** Icon inside a thin circular outline. */
export function CircleIcon({ icon: Icon, size = 44, className = '' }: { icon: IconType; size?: number; className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-ink/80 bg-ivory text-ink ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <Icon size={Math.round(size * 0.42)} />
    </span>
  )
}

/** Big blue condensed number: 01, 02… */
export const NumberLabel = ({ n, className = '' }: { n: number; className?: string }) => (
  <span className={`display text-blue-500 ${className}`} aria-hidden="true">
    {String(n).padStart(2, '0')}
  </span>
)

/** Outlined uppercase pill. */
export const Chip = ({ children }: { children: ReactNode }) => (
  <span className="inline-flex min-h-8 items-center rounded-full border border-ink/70 px-3 text-[11px] font-semibold tracking-[0.12em] text-ink uppercase">
    {children}
  </span>
)

/** Small badge (on cards). Orange bg → ink text, never orange text. */
export const Badge = ({ children, tone = 'orange' }: { children: ReactNode; tone?: 'orange' | 'blue' | 'outline' }) => {
  const tones = {
    orange: 'bg-orange-500 text-ink',
    blue: 'bg-blue-500 text-white',
    outline: 'border border-ink/70 text-ink bg-ivory',
  }
  return <span className={`inline-flex h-6 items-center rounded-full px-2.5 text-[11px] font-bold tracking-[0.12em] uppercase ${tones[tone]}`}>{children}</span>
}

/** Plain bordered box (flat). */
export const Card = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <Box className={`rounded-md border border-line bg-ivory ${className}`}>{children}</Box>
)

/** Text link with arrow, 40px target. */
export function ArrowLink({ to, children, external }: { to: string; children: ReactNode; external?: boolean }) {
  const cls = 'group inline-flex min-h-10 items-center gap-2 text-[15px] font-bold text-blue-600 hover:underline underline-offset-4'
  const inner = (
    <>
      {children}
      <LuArrowRight aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1" />
    </>
  )
  return external ? (
    <a className={cls} href={to} target="_blank" rel="noopener noreferrer">
      {inner}
    </a>
  ) : (
    <Link className={cls} to={to}>
      {inner}
    </Link>
  )
}
