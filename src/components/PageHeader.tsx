import type { ReactNode } from 'react'
import { Reveal } from './motion'
import { Label, SectionTitle } from './ui'

/** Shared top block for inner pages: label, big Anton title, intro, hairline. */
export function PageHeader({ label, title, intro, children }: { label: string; title: string; intro?: ReactNode; children?: ReactNode }) {
  return (
    <header className="wrap pt-10 md:pt-14">
      <Label className="text-orange-700">{label}</Label>
      <div className="mt-3">
        <SectionTitle as="h1" size="xl" sparkle>
          {title}
        </SectionTitle>
      </div>
      {intro && (
        <Reveal>
          <p className="mt-5 max-w-[60ch] text-[17px] text-muted">{intro}</p>
        </Reveal>
      )}
      {children}
      <hr className="mt-8 border-0 border-t border-ink" />
    </header>
  )
}
