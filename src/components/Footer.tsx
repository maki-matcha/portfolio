import { Link } from 'react-router-dom'
import { SiGithub } from 'react-icons/si'
import { LuLinkedin } from 'react-icons/lu'
import { LuMail } from 'react-icons/lu'
import { profile } from '../content/profile'
import { navItems } from './Header'
import { Sparkle } from './ui'
import { makiSettings, useMakiSettings } from '../mascot/settings'

export const socials = [
  { label: 'GitHub', href: profile.github, icon: SiGithub },
  { label: 'LinkedIn', href: profile.linkedin, icon: LuLinkedin },
  { label: 'Email', href: `mailto:${profile.email}`, icon: LuMail },
]

const toggle =
  'inline-flex min-h-10 items-center text-[15px] font-bold text-blue-600 underline-offset-4 hover:underline max-[860px]:min-h-11'

/** Footer controls for Maki, the pixel mascot: show/hide and sound (saved). */
function MakiToggles() {
  const { hidden, sound } = useMakiSettings()
  return (
    <div className="wrap flex flex-wrap items-center gap-x-8 pb-5 text-[13px] text-muted">
      <span>Maki, the pixel mascot:</span>
      <button type="button" className={toggle} aria-pressed={!hidden} onClick={() => makiSettings.set({ hidden: !hidden })}>
        {hidden ? 'Show Maki' : 'Hide Maki'}
      </button>
      {!hidden && (
        <button type="button" className={toggle} aria-pressed={sound} onClick={() => makiSettings.set({ sound: !sound })}>
          {sound ? 'Sound: on' : 'Sound: off'}
        </button>
      )}
    </div>
  )
}

export function Footer() {
  return (
    <footer data-maki-platform className="mt-16 border-t border-ink md:mt-24">
      <div className="wrap grid grid-cols-1 gap-8 py-10 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,auto)] md:items-start">
        <div>
          <Link to="/" className="display inline-flex min-h-10 items-center gap-2 text-[28px] text-ink">
            {profile.fullName} <Sparkle size={16} />
          </Link>
          <p className="mt-2 max-w-sm text-[15px] text-muted">
            {profile.role} in {profile.location}. Websites and web apps for businesses.
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-8">
            {navItems.map((n) => (
              <li key={n.to}>
                <Link to={n.to} className="inline-flex min-h-10 items-center text-[16px] hover:text-blue-600 hover:underline underline-offset-4">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <ul className="flex gap-3">
          {socials.map((s) => (
            <li key={s.label}>
              <a
                href={s.href}
                {...(s.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                aria-label={s.label}
                className="inline-flex size-11 items-center justify-center rounded-full border border-ink/80 transition-colors hover:border-orange-500 hover:text-blue-600"
              >
                <s.icon size={18} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="wrap flex flex-wrap justify-between gap-2 border-t border-line py-5 text-[13px] text-muted">
        <span>© {new Date().getFullYear()} {profile.fullName}</span>
        <span>Built with React, Chakra UI, Tailwind and Motion.</span>
      </div>
      <MakiToggles />
    </footer>
  )
}
