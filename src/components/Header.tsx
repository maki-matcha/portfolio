import { Button, CloseButton, Drawer, Portal } from '@chakra-ui/react'
import { useState } from 'react'
import { LuDownload, LuMenu } from 'react-icons/lu'
import { Link, NavLink } from 'react-router-dom'
import { profile } from '../content/profile'
import { ButtonLink, Sparkle } from './ui'

export const navItems = [
  { to: '/work', label: 'Work' },
  { to: '/demos', label: 'Demos' },
  { to: '/services', label: 'Services' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

const linkCls = ({ isActive }: { isActive: boolean }) =>
  `relative inline-flex min-h-10 items-center text-[16px] font-medium transition-colors hover:text-blue-600 ${
    isActive ? 'text-blue-600 after:absolute after:inset-x-0 after:bottom-1 after:h-[2px] after:bg-blue-500' : 'text-ink'
  }`

export function Header() {
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ivory/90 backdrop-blur-md">
      <div className="wrap flex h-[68px] items-center justify-between gap-6">
        <Link to="/" className="flex min-h-10 items-center gap-2" aria-label={`${profile.fullName} — home`}>
          <Sparkle size={16} />
          <span className="display text-[22px] leading-none tracking-[0.02em] text-ink md:text-[24px]">{profile.fullName}</span>
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-10">
            {navItems.map((n) => (
              <li key={n.to}>
                <NavLink to={n.to} className={linkCls}>
                  {n.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden lg:block">
          <ButtonLink to={profile.resumeUrl} download variant="secondary">
            <LuDownload aria-hidden="true" /> Download resume
          </ButtonLink>
        </div>

        <Drawer.Root open={open} onOpenChange={(e) => setOpen(e.open)} placement="end" size="xs">
          <Drawer.Trigger asChild>
            <Button variant="secondary" className="lg:hidden" aria-label="Open menu">
              <LuMenu aria-hidden="true" /> Menu
            </Button>
          </Drawer.Trigger>
          <Portal>
            <Drawer.Backdrop />
            <Drawer.Positioner>
              <Drawer.Content bg="ivory" color="ink" boxShadow="none" borderLeftWidth="1px" borderColor="ink">
                <Drawer.Header>
                  <Drawer.Title className="display text-[28px]">Menu</Drawer.Title>
                </Drawer.Header>
                <Drawer.Body>
                  <nav aria-label="Mobile">
                    <ul className="flex flex-col">
                      <li>
                        <NavLink to="/" end className={linkCls} onClick={() => setOpen(false)}>
                          Home
                        </NavLink>
                      </li>
                      {navItems.map((n) => (
                        <li key={n.to} className="border-t border-line">
                          <NavLink to={n.to} className={(s) => `${linkCls(s)} min-h-12 w-full`} onClick={() => setOpen(false)}>
                            {n.label}
                          </NavLink>
                        </li>
                      ))}
                    </ul>
                  </nav>
                  <div className="mt-6">
                    <ButtonLink to={profile.resumeUrl} download variant="secondary" w="full">
                      <LuDownload aria-hidden="true" /> Download resume
                    </ButtonLink>
                  </div>
                </Drawer.Body>
                <Drawer.CloseTrigger asChild>
                  <CloseButton size="md" aria-label="Close menu" />
                </Drawer.CloseTrigger>
              </Drawer.Content>
            </Drawer.Positioner>
          </Portal>
        </Drawer.Root>
      </div>
    </header>
  )
}
