import { CloseButton, Dialog, Drawer, Field, Input, NativeSelect, Portal, Textarea, type InputProps } from '@chakra-ui/react'
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { LuMinus, LuPlus } from 'react-icons/lu'
import { paletteVars, type DemoPalette } from './palettes'

/**
 * Photo hero following the UI-standards overlay rule:
 * ~30% dark over the whole image, deepening to ~78% behind the text, plus a soft text shadow.
 */
export function DemoHero({ image, alt, eyebrow, title, text, children, align = 'left' }: {
  image: string; alt: string; eyebrow?: string; title: ReactNode; text?: ReactNode; children?: ReactNode; align?: 'left' | 'center'
}) {
  const gradient =
    align === 'left'
      ? 'linear-gradient(90deg, rgba(0,0,0,.78) 0%, rgba(0,0,0,.62) 40%, rgba(0,0,0,.30) 75%, rgba(0,0,0,.30) 100%)'
      : 'radial-gradient(ellipse at center, rgba(0,0,0,.78) 0%, rgba(0,0,0,.55) 45%, rgba(0,0,0,.30) 100%)'
  return (
    <section className="relative isolate overflow-hidden">
      <img src={image} alt={alt} className="absolute inset-0 -z-10 size-full object-cover" fetchPriority="high" />
      <div aria-hidden="true" className="absolute inset-0 -z-10" style={{ background: 'rgba(0,0,0,.30)' }} />
      <div aria-hidden="true" className="absolute inset-0 -z-10" style={{ background: gradient }} />
      <div className={`wrap flex min-h-[440px] flex-col justify-center py-16 text-white md:min-h-[560px] ${align === 'center' ? 'items-center text-center' : ''}`} style={{ textShadow: '0 1px 12px rgba(0,0,0,.45)' }}>
        {eyebrow && <p className="text-[13px] font-semibold tracking-[0.18em] uppercase">{eyebrow}</p>}
        <h1 className="mt-3 max-w-[16ch] text-[clamp(40px,7vw,76px)] leading-[1.02] font-bold">{title}</h1>
        {text && <p className="mt-4 max-w-[46ch] text-[17px] md:text-[18px]">{text}</p>}
        {children && <div className="mt-7 flex flex-wrap gap-3" style={{ textShadow: 'none' }}>{children}</div>}
      </div>
    </section>
  )
}

/** Demo site top nav (sits under the portfolio bar). */
/**
 * Hides the demo nav while scrolling down (after the hero) and brings it back on any scroll up,
 * so only one bar is ever pinned. Publishes its visible height as --demo-nav-h for other sticky bits.
 */
function useHideOnScroll(threshold = 360) {
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    let last = window.scrollY
    let frame = 0
    const onScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const y = window.scrollY
        if (Math.abs(y - last) < 8) return
        setHidden(y > last && y > threshold)
        last = y
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [threshold])
  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--demo-nav-h', hidden ? '0px' : '64px')
    return () => {
      root.style.removeProperty('--demo-nav-h')
    }
  }, [hidden])
  return [hidden, setHidden] as const
}

export function DemoNav({ brand, mark, links, right }: { brand: string; mark?: ReactNode; links: { href: string; label: string }[]; right?: ReactNode }) {
  const [hidden, setHidden] = useHideOnScroll()
  return (
    <header
      className="sticky top-0 z-40 border-b transition-transform duration-300 motion-reduce:transition-none"
      style={{ background: 'var(--d-surface)', borderColor: 'var(--d-line)', transform: hidden ? 'translateY(-100%)' : 'none' }}
      onFocus={() => setHidden(false)}
    >
      <div className="wrap flex min-h-16 items-center justify-between gap-4">
        <a href="#top" className="inline-flex min-h-10 items-center gap-2 text-[20px] font-bold tracking-tight" style={{ color: 'var(--d-fg)' }}>
          {mark}
          {brand}
        </a>
        <nav aria-label={`${brand} sections`} className="hidden md:block">
          <ul className="flex gap-8">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="inline-flex min-h-10 items-center text-[16px] underline-offset-4 hover:underline">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">{right}</div>
      </div>
    </header>
  )
}

export const DemoSection = ({ id, children, className = '', tone = 'bg' }: { id?: string; children: ReactNode; className?: string; tone?: 'bg' | 'surface' }) => (
  <section id={id} className={`scroll-mt-20 ${className}`} style={{ background: tone === 'surface' ? 'var(--d-surface)' : 'var(--d-bg)' }}>
    <div className="wrap py-12 md:py-20">{children}</div>
  </section>
)

export const DemoHeading = ({ eyebrow, title, text, id }: { eyebrow?: string; title: string; text?: string; id?: string }) => (
  <div className="max-w-[60ch]">
    {eyebrow && <p className="text-[12px] font-semibold tracking-[0.16em] uppercase" style={{ color: 'var(--d-link)' }}>{eyebrow}</p>}
    <h2 id={id} className="mt-2 text-[clamp(28px,4vw,42px)] leading-tight font-bold">{title}</h2>
    {text && <p className="mt-2 text-[16px]" style={{ color: 'var(--d-muted)' }}>{text}</p>}
  </div>
)

const inputStyle: InputProps = {
  h: '44px',
  bg: 'var(--d-surface)',
  borderColor: 'var(--d-line)',
  borderRadius: 'calc(min(var(--d-radius), 10px))',
  color: 'var(--d-fg)',
  fontFamily: 'var(--d-font)',
  fontSize: '16px',
  _placeholder: { color: 'var(--d-muted)', opacity: 0.75 },
  _focusVisible: { borderColor: 'var(--d-primary)', outline: '2px solid var(--d-primary)', outlineOffset: '1px' },
  _invalid: { borderColor: 'var(--d-error)', borderWidth: '1.5px' },
}

/** Labelled text field with a realistic local placeholder. */
export function TextField({ label, required, helper, error, multiline, ...props }: InputProps & { label: string; helper?: string; error?: string; multiline?: boolean }) {
  return (
    <Field.Root required={required} invalid={!!error}>
      <Field.Label fontSize="15px" fontWeight="600" color="var(--d-fg)">
        {label}
        {required && <Field.RequiredIndicator color="var(--d-link)" />}
      </Field.Label>
      {multiline ? <Textarea {...(inputStyle as object)} h="auto" minH="88px" py="2" {...(props as object)} /> : <Input {...inputStyle} {...props} />}
      {helper && !error && <Field.HelperText color="var(--d-muted)">{helper}</Field.HelperText>}
      {error && <Field.ErrorText color="var(--d-error)" fontWeight="600">{error}</Field.ErrorText>}
    </Field.Root>
  )
}

export function SelectField({ label, value, onChange, options, id }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; id?: string }) {
  return (
    <Field.Root>
      <Field.Label fontSize="15px" fontWeight="600" color="var(--d-fg)" htmlFor={id}>
        {label}
      </Field.Label>
      <NativeSelect.Root>
        <NativeSelect.Field
          id={id}
          value={value}
          onChange={(e) => onChange(e.currentTarget.value)}
          h="44px"
          bg="var(--d-surface)"
          borderColor="var(--d-line)"
          borderRadius="calc(min(var(--d-radius), 10px))"
          color="var(--d-fg)"
          fontFamily="var(--d-font)"
          fontSize="16px"
          css={{ '& option': { background: 'var(--d-surface)', color: 'var(--d-fg)' } }}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </NativeSelect.Field>
        <NativeSelect.Indicator color="var(--d-fg)" />
      </NativeSelect.Root>
    </Field.Root>
  )
}

/** − 1 + quantity stepper, 40px+ targets. */
export function QtyStepper({ value, onChange, min = 1, max = 20, label }: { value: number; onChange: (n: number) => void; min?: number; max?: number; label: string }) {
  const btn = 'inline-flex size-10 items-center justify-center disabled:opacity-40'
  return (
    <div className="inline-flex items-center overflow-hidden border" role="group" aria-label={`Quantity for ${label}`} style={{ borderColor: 'var(--d-line)', borderRadius: 'calc(min(var(--d-radius), 12px))', background: 'var(--d-surface)' }}>
      <button type="button" className={btn} onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label={`Decrease ${label}`}>
        <LuMinus aria-hidden="true" />
      </button>
      <span className="w-8 text-center font-semibold tabular-nums" aria-live="polite">
        {value}
      </span>
      <button type="button" className={btn} onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label={`Increase ${label}`}>
        <LuPlus aria-hidden="true" />
      </button>
    </div>
  )
}

/** Chakra Dialog that carries the demo's palette into the portal. */
export function DemoDialog({ open, onOpenChange, title, palette, children, footer, size = 'lg' }: {
  open: boolean; onOpenChange: (o: boolean) => void; title: string; palette: DemoPalette; children: ReactNode; footer?: ReactNode; size?: 'md' | 'lg' | 'xl' | 'cover'
}) {
  const style: CSSProperties = { ...paletteVars(palette), background: 'var(--d-surface)', color: 'var(--d-fg)', fontFamily: 'var(--d-font)' }
  return (
    <Dialog.Root open={open} onOpenChange={(e) => onOpenChange(e.open)} size={size} placement="center" scrollBehavior="inside">
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner px="3">
          <Dialog.Content style={style} boxShadow="none" borderWidth="1px" borderColor="var(--d-line)" borderRadius="16px">
            <Dialog.Header>
              <Dialog.Title fontSize="22px" fontWeight="700" fontFamily="var(--d-font)">
                {title}
              </Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>{children}</Dialog.Body>
            {footer && <Dialog.Footer flexWrap="wrap">{footer}</Dialog.Footer>}
            <Dialog.CloseTrigger asChild>
              <CloseButton size="md" color="var(--d-fg)" aria-label="Close" />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}

/** Chakra Drawer (end side) that carries the demo's palette. */
export function DemoDrawer({ open, onOpenChange, title, palette, children, footer }: {
  open: boolean; onOpenChange: (o: boolean) => void; title: string; palette: DemoPalette; children: ReactNode; footer?: ReactNode
}) {
  const style: CSSProperties = { ...paletteVars(palette), background: 'var(--d-surface)', color: 'var(--d-fg)', fontFamily: 'var(--d-font)' }
  return (
    <Drawer.Root open={open} onOpenChange={(e) => onOpenChange(e.open)} placement="end" size="sm">
      <Portal>
        <Drawer.Backdrop />
        <Drawer.Positioner>
          <Drawer.Content style={style} boxShadow="none" borderLeftWidth="1px" borderColor="var(--d-line)">
            <Drawer.Header>
              <Drawer.Title fontSize="22px" fontWeight="700" fontFamily="var(--d-font)">
                {title}
              </Drawer.Title>
            </Drawer.Header>
            <Drawer.Body>{children}</Drawer.Body>
            {footer && <Drawer.Footer flexDirection="column" alignItems="stretch" gap="3" borderTopWidth="1px" borderColor="var(--d-line)">{footer}</Drawer.Footer>}
            <Drawer.CloseTrigger asChild>
              <CloseButton size="md" color="var(--d-fg)" aria-label="Close" />
            </Drawer.CloseTrigger>
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  )
}

/** Radio card group (used for pickup / delivery, payment etc.). 44px+ targets. */
export function ChoiceGroup<T extends string>({ name, legend, value, onChange, options }: {
  name: string; legend: string; value: T; onChange: (v: T) => void; options: { value: T; label: string; hint?: string }[]
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-[15px] font-semibold">{legend}</legend>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,150px),1fr))] gap-2">
        {options.map((o) => {
          const active = o.value === value
          return (
            <label
              key={o.value}
              className="flex min-h-12 cursor-pointer items-center gap-3 border px-3 py-2 transition-colors focus-within:outline-2 focus-within:outline-offset-2"
              style={{
                borderColor: active ? 'var(--d-primary)' : 'var(--d-line)',
                background: active ? 'color-mix(in srgb, var(--d-primary) 10%, var(--d-surface))' : 'var(--d-surface)',
                borderRadius: 'calc(min(var(--d-radius), 12px))',
                outlineColor: 'var(--d-primary)',
              }}
            >
              <input type="radio" name={name} value={o.value} checked={active} onChange={() => onChange(o.value)} className="size-4 accent-[var(--d-primary)]" />
              <span>
                <span className="block font-semibold">{o.label}</span>
                {o.hint && <span className="block text-[13px]" style={{ color: 'var(--d-muted)' }}>{o.hint}</span>}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

/** Filter chip (toggle button), 40px tall. */
export function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className="inline-flex min-h-10 items-center border px-4 text-[15px] font-semibold transition-colors"
      style={{
        borderRadius: 'var(--d-radius)',
        borderColor: active ? 'var(--d-primary)' : 'var(--d-line)',
        background: active ? 'var(--d-primary)' : 'var(--d-surface)',
        color: active ? 'var(--d-on-primary)' : 'var(--d-fg)',
      }}
    >
      {children}
    </button>
  )
}
