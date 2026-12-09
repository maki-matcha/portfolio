import { Link } from 'react-router-dom'
import { SiGithub } from 'react-icons/si'
import { LuLinkedin } from 'react-icons/lu'
import { LuMail } from 'react-icons/lu'
import { profile } from '../content/profile'
import { navItems } from './Header'
import { Sparkle } from './ui'

export const socials = [
  { label: 'GitHub', href: profile.github, icon: SiGithub },
  { label: 'LinkedIn', href: profile.linkedin, icon: LuLinkedin },
  { label: 'Email', href: `mailto:${profile.email}`, icon: LuMail },
]

export function Footer() {
  return (
    <footer className="mt-16 border-t border-ink md:mt-24">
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
    </footer>
  )
}
