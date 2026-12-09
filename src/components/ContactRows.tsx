import { IconButton } from '@chakra-ui/react'
import { LuCopy, LuMail, LuMapPin, LuClock } from 'react-icons/lu'
import { SiGithub } from 'react-icons/si'
import { LuLinkedin } from 'react-icons/lu'
import type { IconType } from 'react-icons'
import { profile } from '../content/profile'
import { toaster } from './toaster'
import { CircleIcon } from './ui'

export async function copyEmail() {
  try {
    await navigator.clipboard.writeText(profile.email)
    toaster.create({ title: 'Email copied', type: 'success', duration: 2500 })
  } catch {
    toaster.create({ title: `Copy failed — my email is ${profile.email}`, type: 'error' })
  }
}

type Row = { icon: IconType; label: string; value: string; href?: string; copy?: boolean }

/** Contact rows with circled icons. Each link row is a full 40px+ target. */
export function ContactRows({ extended = false }: { extended?: boolean }) {
  const rows: Row[] = [
    { icon: LuMail, label: 'Email', value: profile.email, href: `mailto:${profile.email}`, copy: true },
    { icon: SiGithub, label: 'GitHub', value: `github.com/${profile.githubHandle}`, href: profile.github },
    ...(extended ? [{ icon: LuLinkedin, label: 'LinkedIn', value: 'Vincent Louise Collamat', href: profile.linkedin }] : []),
    { icon: LuMapPin, label: 'Location', value: `${profile.location} · working with clients anywhere` },
    ...(extended ? [{ icon: LuClock, label: 'Response time', value: profile.responseTime }] : []),
  ]
  return (
    <ul className="divide-y divide-line border-y border-line">
      {rows.map((r) => {
        const body = (
          <>
            <CircleIcon icon={r.icon} size={44} />
            <span className="min-w-0">
              <span className="label-caps block text-[11px] text-muted">{r.label}</span>
              <span className="block text-[16px] font-medium break-words text-ink">{r.value}</span>
            </span>
          </>
        )
        return (
          <li key={r.label} className="flex items-center gap-3 py-3">
            {r.href ? (
              <a
                href={r.href}
                {...(r.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="flex min-h-11 min-w-0 flex-1 items-center gap-4 hover:text-blue-600 [&:hover_.block]:underline"
              >
                {body}
              </a>
            ) : (
              <div className="flex min-h-11 min-w-0 flex-1 items-center gap-4">{body}</div>
            )}
            {r.copy && (
              <IconButton variant="secondary" aria-label="Copy email address" onClick={copyEmail}>
                <LuCopy />
              </IconButton>
            )}
          </li>
        )
      })}
    </ul>
  )
}
