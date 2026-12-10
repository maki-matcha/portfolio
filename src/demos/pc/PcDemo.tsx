import '@fontsource-variable/space-grotesk'
import { Button } from '@chakra-ui/react'
import { lazy, Suspense, useMemo, useState, type ChangeEvent } from 'react'
import { LuCircleAlert, LuCircleCheck, LuCpu, LuPackageCheck, LuShieldCheck, LuShoppingCart, LuTrash2, LuWrench, LuZap } from 'react-icons/lu'
import hero from '../../assets/demos/pc/hero.webp'
import buildPhoto from '../../assets/demos/pc/build.webp'
import { DemoShell, makeCode, peso } from '../DemoShell'
import { ChoiceGroup, DemoDrawer, DemoHeading, DemoNav, DemoSection, FilterChip, QtyStepper, SelectField, TextField } from '../kit'
import { palettes } from '../palettes'
import { FREE_ASSEMBLY_OVER, parts, presets, SHIPPING, shelves, slots, sortParts, type Category } from './data'

const byId = (id: string) => parts.find((p) => p.id === id)!
const Build3D = lazy(() => import('./Build3D'))

/** Jump from a part in the 3D view to its menu in the planner. */
const focusSlot = (cat: Category) => {
  const el = document.getElementById(`slot-${cat}`)
  el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  el?.focus({ preventScroll: true })
}
type Step = 'cart' | 'checkout' | 'done'
type Ship = 'pickup' | 'metro' | 'province'
type Pay = 'gcash' | 'bank' | 'cod'

export default function PcDemo() {
  const pal = palettes.pc
  // catalogue
  const [shelf, setShelf] = useState('all')
  const [sort, setSort] = useState('featured')
  // cart
  const [cart, setCart] = useState<Record<string, number>>({})
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState<Step>('cart')
  const [ship, setShip] = useState<Ship>('metro')
  const [pay, setPay] = useState<Pay>('gcash')
  const [assemble, setAssemble] = useState(false)
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '', city: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [order, setOrder] = useState<{ code: string; total: number } | null>(null)
  // builder
  const [build, setBuild] = useState<Partial<Record<Category, string>>>({})

  const visible = useMemo(() => {
    const cats = shelves.find((s) => s.id === shelf)!.cats
    return sortParts(cats.length ? parts.filter((p) => cats.includes(p.cat)) : parts, sort)
  }, [shelf, sort])

  const lines = Object.entries(cart)
    .filter(([, q]) => q > 0)
    .map(([id, qty]) => ({ part: byId(id), qty }))
  const count = lines.reduce((n, l) => n + l.qty, 0)
  const subtotal = lines.reduce((s, l) => s + l.qty * l.part.price, 0)
  const assemblyFee = assemble ? (subtotal >= FREE_ASSEMBLY_OVER ? 0 : 1500) : 0
  const total = subtotal + (lines.length ? SHIPPING[ship] : 0) + assemblyFee

  const add = (id: string, n = 1) => setCart((c) => ({ ...c, [id]: Math.min(10, (c[id] ?? 0) + n) }))
  const openCart = () => {
    if (step === 'done') setStep('cart')
    setOpen(true)
  }

  // ----- build planner -----
  const chosen = slots.map((s) => ({ slot: s, part: build[s.cat] ? byId(build[s.cat]!) : null }))
  const cpu = build.CPU ? byId(build.CPU) : null
  const mobo = build.Motherboard ? byId(build.Motherboard) : null
  const psu = build.Power ? byId(build.Power) : null
  const draw = chosen.reduce((w, c) => w + (c.part?.watts ?? 0), 0) + (chosen.some((c) => c.part) ? 25 : 0) // + fans/USB headroom
  const recommended = Math.ceil((draw * 1.4) / 50) * 50
  const buildTotal = chosen.reduce((s, c) => s + (c.part?.price ?? 0), 0)
  const checks: { ok: boolean; text: string }[] = []
  if (cpu && mobo) checks.push(cpu.socket === mobo.socket ? { ok: true, text: `CPU and motherboard both use ${cpu.socket}.` } : { ok: false, text: `Socket mismatch: ${cpu.name} is ${cpu.socket}, the motherboard is ${mobo.socket}.` })
  if (psu && draw > 0) checks.push(psu.output! >= recommended ? { ok: true, text: `${psu.output} W covers the ~${draw} W estimate with headroom.` } : { ok: false, text: `${psu.output} W is tight for ~${draw} W. We recommend ${recommended} W or more.` })
  const missing = slots.filter((s) => s.required && !build[s.cat]).map((s) => s.label)
  const buildReady = missing.length === 0 && checks.every((c) => c.ok)

  const addBuild = () => {
    chosen.forEach((c) => c.part && add(c.part.id))
    setAssemble(true)
    openCart()
  }

  // ----- checkout -----
  const field = (k: keyof typeof form) => ({
    value: form[k],
    onChange: (e: ChangeEvent<HTMLInputElement>) => setForm((s) => ({ ...s, [k]: e.target.value })),
    error: errors[k],
  })
  const placeOrder = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Please enter your name.'
    if (!/^(\+?63|0)9\d{2}\s?\d{3}\s?\d{4}$/.test(form.phone.replace(/-/g, ' ').trim())) e.phone = 'Use a PH mobile number, e.g. 0917 123 4567.'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Please enter a valid email.'
    if (ship !== 'pickup') {
      if (!form.address.trim()) e.address = 'Please enter your street address.'
      if (!form.city.trim()) e.city = 'Please enter your city.'
    }
    setErrors(e)
    if (Object.keys(e).length) return
    setOrder({ code: makeCode('PP'), total })
    setCart({})
    setStep('done')
  }

  const cardStyle = { borderColor: 'var(--d-line)', background: 'var(--d-surface)', borderRadius: 'var(--d-radius)' }

  return (
    <DemoShell
      slug="pc"
      getList={[
        'A parts catalogue with specs, stock levels and filters your customers actually use',
        'A build planner that catches socket and power-supply mistakes before checkout',
        'Pickup or delivery, GCash / bank transfer, and order codes for your counter',
        'An admin view to update prices and stock in seconds — no developer needed',
      ]}
    >
      <div id="top" />
      <DemoNav
        brand="Piyesa PC"
        mark={<LuCpu aria-hidden="true" style={{ color: 'var(--d-primary)' }} />}
        links={[
          { href: '#parts', label: 'Parts' },
          { href: '#builder', label: 'Build planner' },
          { href: '#assembly', label: 'Assembly' },
          { href: '#visit', label: 'Visit' },
        ]}
        right={
          <Button variant="demoPrimary" onClick={openCart} aria-label={`Open cart, ${count} ${count === 1 ? 'item' : 'items'}`}>
            <LuShoppingCart aria-hidden="true" /> Cart <span className="tabular-nums">({count})</span>
          </Button>
        }
      />

      <section aria-labelledby="hero-h" style={{ borderColor: 'var(--d-line)', background: 'radial-gradient(ellipse at 85% 15%, color-mix(in srgb, var(--d-accent) 20%, transparent) 0%, transparent 55%), radial-gradient(ellipse at 10% 100%, color-mix(in srgb, var(--d-primary) 12%, transparent) 0%, transparent 50%), var(--d-bg)' }}>
        <div className="wrap grid grid-cols-1 gap-10 pt-12 pb-10 md:pt-20 md:pb-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-center lg:gap-14">
          <div>
            <p className="inline-flex items-center gap-2 border px-3 py-1.5 text-[13px] font-semibold" style={{ borderColor: 'var(--d-line)', borderRadius: 'var(--d-radius)' }}>
              <span aria-hidden="true" className="size-2 rounded-full" style={{ background: 'var(--d-primary)' }} /> In stock · Gilmore, Quezon City
            </p>
            <h1 id="hero-h" className="mt-5 text-[clamp(40px,6vw,72px)] leading-[1] font-bold">
              Parts in stock.
              <br />
              <span style={{ color: 'var(--d-primary)' }}>Builds that boot.</span>
            </h1>
            <p className="mt-4 max-w-[46ch] text-[17px]" style={{ color: 'var(--d-muted)' }}>Graphics cards, processors and everything in between — tested before they leave the shop.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild variant="demoPrimary" size="lg">
                <a href="#builder">Plan a build</a>
              </Button>
              <Button asChild variant="demoSecondary" size="lg">
                <a href="#parts">Shop parts</a>
              </Button>
            </div>
            <dl className="mt-10 grid grid-cols-3 gap-4 border-t pt-6" style={{ borderColor: 'var(--d-line)' }}>
              {[
                [String(parts.length), 'Parts on the shelf'],
                ['Free', `Assembly over ${peso(FREE_ASSEMBLY_OVER)}`],
                ['100%', 'Tested before shipping'],
              ].map(([v, l]) => (
                <div key={l}>
                  <dt className="sr-only">{l}</dt>
                  <dd className="text-[26px] leading-none font-bold tabular-nums md:text-[32px]">{v}</dd>
                  <dd className="mt-1 text-[13px]" style={{ color: 'var(--d-muted)' }}>{l}</dd>
                </div>
              ))}
            </dl>
          </div>
          <figure className="relative">
            <img src={hero} alt="Gaming PC with RGB lighting next to a monitor" fetchPriority="high" className="aspect-[4/3] w-full border object-cover" style={{ borderColor: 'var(--d-line)', borderRadius: 'var(--d-radius)' }} />
            <figcaption className="absolute bottom-3 left-3 flex items-center gap-2 border px-3 py-2 text-[13px] font-semibold" style={{ background: 'color-mix(in srgb, var(--d-bg) 88%, transparent)', borderColor: 'var(--d-line)', borderRadius: 'var(--d-radius)' }}>
              <LuCpu aria-hidden="true" style={{ color: 'var(--d-accent)' }} /> {presets[0].label} — try it in the planner
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Value strip */}
      <div className="border-y" style={{ borderColor: 'var(--d-line)', background: 'var(--d-surface)' }}>
        <ul className="wrap grid grid-cols-1 gap-3 py-5 text-[15px] lg:flex lg:items-center lg:justify-between lg:gap-6">
          {[
            [LuShieldCheck, 'Official warranty on every part'],
            [LuPackageCheck, 'Tested before release'],
            [LuWrench, 'Free assembly over ₱50,000'],
          ].map(([Icon, t]) => {
            const I = Icon as typeof LuZap
            return (
              <li key={t as string} className="flex items-center gap-3">
                <I aria-hidden="true" style={{ color: 'var(--d-primary)' }} /> {t as string}
              </li>
            )
          })}
        </ul>
      </div>

      {/* Catalogue */}
      <DemoSection id="parts">
        <DemoHeading eyebrow="In stock" title="Shop parts" text="Prices include VAT. Stock updates every hour from our Gilmore store." />
        <div className="mt-6 flex flex-col gap-4">
          <div role="group" aria-label="Category" className="flex flex-wrap gap-2">
            {shelves.map((s) => (
              <FilterChip key={s.id} active={shelf === s.id} onClick={() => setShelf(s.id)}>
                {s.label}
              </FilterChip>
            ))}
          </div>
          <div className="flex flex-wrap items-end justify-between gap-4">
          <p className="text-[14px]" style={{ color: 'var(--d-muted)' }} aria-live="polite">
            {visible.length} {visible.length === 1 ? 'product' : 'products'}
          </p>
          <div className="w-full sm:w-[240px]">
            <SelectField
              id="pc-sort"
              label="Sort by"
              value={sort}
              onChange={setSort}
              options={[
                { value: 'featured', label: 'Featured' },
                { value: 'price-asc', label: 'Price: low to high' },
                { value: 'price-desc', label: 'Price: high to low' },
              ]}
            />
          </div>
          </div>
        </div>
        <ul className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p) => (
            <li key={p.id} className="flex flex-col overflow-hidden border transition hover:-translate-y-0.5" style={cardStyle}>
              <div className="relative aspect-[4/3] overflow-hidden" style={{ background: '#0A0D12' }}>
                <img src={p.image} alt={p.alt} loading="lazy" decoding="async" className="size-full object-cover" />
                {p.tag && (
                  <span className="absolute top-3 left-3 rounded-[6px] px-2.5 py-1 text-[12px] font-bold" style={{ background: 'var(--d-primary)', color: 'var(--d-on-primary)' }}>
                    {p.tag}
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-4">
                <p className="text-[12px] font-semibold tracking-[0.12em] uppercase" style={{ color: 'var(--d-accent)' }}>
                  {p.cat === 'Peripheral' ? 'Gear' : p.cat}
                </p>
                <h3 className="mt-1 text-[18px] leading-snug font-bold">{p.name}</h3>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {p.specs.map((s) => (
                    <li key={s} className="rounded-[6px] border px-2 py-0.5 text-[13px] font-semibold" style={{ borderColor: 'var(--d-line)', color: 'var(--d-fg)' }}>
                      {s}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex items-end justify-between gap-3 pt-5">
                  <div>
                    <p className="text-[22px] font-bold tabular-nums">{peso(p.price)}</p>
                    <p className="text-[13px]" style={{ color: p.stock <= 4 ? 'var(--d-accent)' : 'var(--d-muted)' }}>
                      {p.stock <= 4 ? `Only ${p.stock} left` : 'In stock'}
                    </p>
                  </div>
                  <Button variant="demoPrimary" onClick={() => add(p.id)} aria-label={`Add ${p.name} to cart`}>
                    Add to cart
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </DemoSection>

      {/* Build planner */}
      <DemoSection id="builder" tone="surface">
        <DemoHeading eyebrow="Build planner" title="Plan your build" text="Pick a part for each slot. We check that the processor fits the motherboard and that the power supply has headroom." />
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="text-[15px] font-semibold">Start from:</span>
          {presets.map((p) => (
            <FilterChip key={p.label} active={false} onClick={() => setBuild(Object.fromEntries(p.ids.map((id) => [byId(id).cat, id])))}>
              {p.label}
            </FilterChip>
          ))}
          <Button variant="demoTertiary" onClick={() => setBuild({})} disabled={!Object.keys(build).length}>
            Clear
          </Button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="min-w-0">
          <Suspense fallback={<div className="aspect-[4/3] w-full animate-pulse sm:aspect-[16/10]" style={{ background: 'var(--d-bg)', borderRadius: 'var(--d-radius)' }} aria-label="Loading 3D preview" />}>
            <Build3D build={build} onPick={focusSlot} />
          </Suspense>
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {slots.map((s) => (
              <SelectField
                key={s.cat}
                id={`slot-${s.cat}`}
                label={s.label}
                value={build[s.cat] ?? ''}
                onChange={(v) => setBuild((b) => ({ ...b, [s.cat]: v || undefined }))}
                options={[{ value: '', label: 'Choose…' }, ...parts.filter((p) => p.cat === s.cat).map((p) => ({ value: p.id, label: `${p.name} — ${peso(p.price)}` }))]}
              />
            ))}
          </div>
          </div>

          <aside aria-label="Build summary" className="border p-5 lg:sticky lg:top-[calc(var(--demo-nav-h,64px)+24px)] lg:self-start lg:transition-[top] lg:duration-300" style={{ ...cardStyle, background: 'var(--d-bg)' }}>
            <h3 className="text-[20px] font-bold">Your build</h3>
            <div className="mt-4">
              <div className="flex items-baseline justify-between text-[15px]">
                <span className="inline-flex items-center gap-2">
                  <LuZap aria-hidden="true" style={{ color: 'var(--d-primary)' }} /> Estimated power
                </span>
                <span className="font-bold tabular-nums">~{draw} W</span>
              </div>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full" style={{ background: 'var(--d-line)' }} role="meter" aria-label="Estimated power draw versus power supply" aria-valuemin={0} aria-valuemax={psu?.output ?? 1000} aria-valuenow={draw}>
                <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${Math.min(100, (draw / (psu?.output ?? 1000)) * 100)}%`, background: psu && psu.output! < recommended ? 'var(--d-error)' : 'var(--d-primary)' }} />
              </div>
              <p className="mt-1 text-[13px]" style={{ color: 'var(--d-muted)' }}>
                {psu ? `of ${psu.output} W power supply` : draw ? `Recommended PSU: ${recommended} W or more` : 'Add parts to see an estimate'}
              </p>
            </div>

            <ul className="mt-4 space-y-2 text-[14px]">
              {checks.map((c) => (
                <li key={c.text} className="flex items-start gap-2" style={{ color: c.ok ? 'var(--d-fg)' : 'var(--d-error)' }}>
                  {c.ok ? <LuCircleCheck aria-hidden="true" className="mt-0.5 shrink-0" style={{ color: 'var(--d-primary)' }} /> : <LuCircleAlert aria-hidden="true" className="mt-0.5 shrink-0" />}
                  <span className={c.ok ? '' : 'font-semibold'}>{c.text}</span>
                </li>
              ))}
              {missing.length > 0 && (
                <li className="flex items-start gap-2" style={{ color: 'var(--d-muted)' }}>
                  <LuCircleAlert aria-hidden="true" className="mt-0.5 shrink-0" />
                  <span>Still needed: {missing.join(', ')}.</span>
                </li>
              )}
            </ul>

            <dl className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] gap-y-1 border-t pt-4 tabular-nums" style={{ borderColor: 'var(--d-line)' }}>
              <dt>Parts</dt>
              <dd className="text-right">{chosen.filter((c) => c.part).length} / {slots.length}</dd>
              <dt>Assembly</dt>
              <dd className="text-right">{buildTotal >= FREE_ASSEMBLY_OVER ? 'Free' : peso(1500)}</dd>
              <dt className="text-[20px] font-bold">Total</dt>
              <dd className="text-right text-[20px] font-bold">{peso(buildTotal)}</dd>
            </dl>
            <Button variant="demoPrimary" w="full" mt="4" disabled={!buildReady} onClick={addBuild}>
              <LuShoppingCart aria-hidden="true" /> Add build to cart
            </Button>
            {!buildReady && <p className="mt-2 text-[13px]" style={{ color: 'var(--d-muted)' }}>Fill every required slot and fix any warnings to continue.</p>}
          </aside>
        </div>
      </DemoSection>

      {/* Assembly */}
      <DemoSection id="assembly">
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2">
          <img src={buildPhoto} alt="Open PC case with parts installed" loading="lazy" className="aspect-[4/3] w-full object-cover" style={{ borderRadius: 'var(--d-radius)' }} />
          <div>
            <DemoHeading eyebrow="Assembly service" title="We build it, test it, then hand it over." />
            <ol className="mt-6 space-y-4">
              {[
                ['Built by a technician', 'Clean cable management, BIOS updated, XMP / EXPO turned on.'],
                ['Stress-tested for 2 hours', 'CPU and GPU temperatures logged so you know it runs cool.'],
                ['Ready in 1–2 days', 'Pick it up in Gilmore or we deliver it, padded and insured.'],
              ].map(([t, d], i) => (
                <li key={t} className="flex gap-4">
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-[15px] font-bold" style={{ background: 'var(--d-primary)', color: 'var(--d-on-primary)' }}>
                    {i + 1}
                  </span>
                  <span>
                    <span className="block font-bold">{t}</span>
                    <span className="block text-[15px]" style={{ color: 'var(--d-muted)' }}>{d}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </DemoSection>

      {/* Visit */}
      <DemoSection id="visit" tone="surface">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {[
            ['Store', 'Unit 3F-21, Gilmore IT Center, Aurora Blvd., Quezon City (fictional)'],
            ['Hours', 'Mon–Sat 10:00 AM – 8:00 PM · Sun 11:00 AM – 6:00 PM'],
            ['Call or Viber', '0917 123 4567'],
          ].map(([t, d]) => (
            <div key={t}>
              <h3 className="text-[18px] font-bold">{t}</h3>
              <p className="mt-1" style={{ color: 'var(--d-muted)' }}>{d}</p>
            </div>
          ))}
        </div>
      </DemoSection>

      {/* Cart / checkout */}
      <DemoDrawer
        open={open}
        onOpenChange={setOpen}
        title={step === 'done' ? 'Order placed' : step === 'checkout' ? 'Checkout' : 'Your cart'}
        palette={pal}
        footer={
          step === 'done' ? (
            <Button variant="demoPrimary" onClick={() => { setOpen(false); setStep('cart') }}>
              Keep shopping
            </Button>
          ) : lines.length ? (
            <>
              <Totals subtotal={subtotal} ship={SHIPPING[ship]} assembly={assemble ? assemblyFee : null} total={total} />
              {step === 'cart' ? (
                <Button variant="demoPrimary" onClick={() => setStep('checkout')}>
                  Checkout · {peso(total)}
                </Button>
              ) : (
                <>
                  <Button variant="demoPrimary" onClick={placeOrder}>
                    Place order · {peso(total)}
                  </Button>
                  <Button variant="demoTertiary" onClick={() => setStep('cart')}>
                    Back to cart
                  </Button>
                </>
              )}
            </>
          ) : undefined
        }
      >
        {step === 'done' && order ? (
          <div className="py-4 text-center">
            <LuCircleCheck aria-hidden="true" size={42} className="mx-auto" style={{ color: 'var(--d-primary)' }} />
            <p className="mt-3 text-[20px] font-bold">Salamat, {form.name.split(' ')[0]}!</p>
            <p className="mt-1" style={{ color: 'var(--d-muted)' }}>
              {pay === 'cod' ? 'Pay when it arrives.' : pay === 'gcash' ? 'We’ve emailed you our GCash details.' : 'We’ve emailed you our bank details.'} We’ll send updates to {form.email}.
            </p>
            <p className="mt-4 text-[13px] tracking-[0.14em] uppercase" style={{ color: 'var(--d-muted)' }}>Order number</p>
            <p className="text-[28px] font-bold whitespace-nowrap tabular-nums">{order.code}</p>
            <p className="mt-1 tabular-nums">Total {peso(order.total)}</p>
            <p className="mt-3 text-[13px]" style={{ color: 'var(--d-muted)' }}>Demo only — no order was sent and nothing was charged.</p>
          </div>
        ) : lines.length === 0 ? (
          <p style={{ color: 'var(--d-muted)' }}>Your cart is empty. Add parts from the catalogue or plan a build.</p>
        ) : step === 'cart' ? (
          <div className="grid gap-5">
            <ul className="divide-y" style={{ borderColor: 'var(--d-line)' }}>
              {lines.map(({ part, qty }) => (
                <li key={part.id} className="flex gap-3 py-3" style={{ borderColor: 'var(--d-line)' }}>
                  <img src={part.image} alt="" className="size-16 shrink-0 object-cover" style={{ borderRadius: '6px' }} />
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-2">
                      <p className="text-[15px] leading-snug font-semibold">{part.name}</p>
                      <p className="font-semibold whitespace-nowrap tabular-nums">{peso(part.price * qty)}</p>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <QtyStepper value={qty} min={1} max={10} onChange={(n) => setCart((c) => ({ ...c, [part.id]: n }))} label={part.name} />
                      <Button variant="demoTertiary" onClick={() => setCart((c) => ({ ...c, [part.id]: 0 }))} aria-label={`Remove ${part.name}`}>
                        <LuTrash2 aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px]">
              <input type="checkbox" checked={assemble} onChange={(e) => setAssemble(e.target.checked)} className="size-5 accent-[var(--d-primary)]" />
              <span>
                <span className="font-semibold">Assemble and test my build</span>
                <span className="block text-[13px]" style={{ color: 'var(--d-muted)' }}>{subtotal >= FREE_ASSEMBLY_OVER ? 'Free on this order' : `${peso(1500)} · free over ${peso(FREE_ASSEMBLY_OVER)}`}</span>
              </span>
            </label>
            <ChoiceGroup<Ship>
              name="ship"
              legend="Delivery"
              value={ship}
              onChange={(v) => { setShip(v); if (v !== 'metro' && pay === 'cod') setPay('gcash') }}
              options={[
                { value: 'pickup', label: 'Store pickup', hint: 'Free · Gilmore' },
                { value: 'metro', label: 'Metro Manila', hint: `${peso(SHIPPING.metro)} · 1–2 days` },
                { value: 'province', label: 'Provincial', hint: `${peso(SHIPPING.province)} · 3–5 days` },
              ]}
            />
          </div>
        ) : (
          <form className="grid gap-4" noValidate onSubmit={(e) => { e.preventDefault(); placeOrder() }}>
            <TextField label="Full name" required placeholder="Juan dela Cruz" autoComplete="name" {...field('name')} />
            <TextField label="Mobile number" required type="tel" placeholder="0917 123 4567" autoComplete="tel" {...field('phone')} />
            <TextField label="Email" required type="email" placeholder="juan@example.com" autoComplete="email" {...field('email')} />
            {ship !== 'pickup' && (
              <>
                <TextField label="Street address" required placeholder="123 Mabini St., Brgy. San Roque" autoComplete="street-address" {...field('address')} />
                <TextField label="City / municipality" required placeholder="Quezon City" autoComplete="address-level2" {...field('city')} />
              </>
            )}
            <ChoiceGroup<Pay>
              name="pay"
              legend="Payment"
              value={pay}
              onChange={setPay}
              options={[
                { value: 'gcash', label: 'GCash', hint: 'Demo — no payment taken' },
                { value: 'bank', label: 'Bank transfer' },
                ...(ship === 'metro' ? [{ value: 'cod' as Pay, label: 'Cash on delivery' }] : []),
              ]}
            />
          </form>
        )}
      </DemoDrawer>
    </DemoShell>
  )
}

function Totals({ subtotal, ship, assembly, total }: { subtotal: number; ship: number; assembly: number | null; total: number }) {
  return (
    <dl className="grid grid-cols-[minmax(0,1fr)_auto] gap-y-1 text-[15px] tabular-nums">
      <dt>Subtotal</dt>
      <dd className="text-right">{peso(subtotal)}</dd>
      <dt>Delivery</dt>
      <dd className="text-right">{ship ? peso(ship) : 'Free'}</dd>
      {assembly !== null && (
        <>
          <dt>Assembly</dt>
          <dd className="text-right">{assembly ? peso(assembly) : 'Free'}</dd>
        </>
      )}
      <dt className="text-[18px] font-bold">Total</dt>
      <dd className="text-right text-[18px] font-bold">{peso(total)}</dd>
    </dl>
  )
}
