import '@fontsource-variable/bricolage-grotesque'
import { Button, Tabs } from '@chakra-ui/react'
import { useState } from 'react'
import { LuClock, LuCoffee, LuMapPin, LuMountain, LuPlus, LuShoppingBag, LuCircleCheck } from 'react-icons/lu'
import hero from '../../assets/demos/coffee/hero.webp'
import latteArt from '../../assets/demos/coffee/latte-art.webp'
import beans from '../../assets/demos/coffee/beans.webp'
import heartLatte from '../../assets/demos/coffee/heart-latte.webp'
import iced from '../../assets/demos/coffee/iced.webp'
import croissants from '../../assets/demos/coffee/croissants.webp'
import { DemoShell, makeCode, peso } from '../DemoShell'
import { ChoiceGroup, DemoDialog, DemoHeading, DemoNav, DemoSection, QtyStepper, TextField } from '../kit'
import { palettes } from '../palettes'

type Item = { id: string; name: string; text: string; price: number; tag?: string }
const menu: { value: string; label: string; image: string; alt: string; items: Item[] }[] = [
  {
    value: 'coffee',
    label: 'Coffee',
    image: heartLatte,
    alt: 'Heart latte art on a bed of roasted beans',
    items: [
      { id: 'c1', name: 'Barako Espresso', text: 'Double shot of Batangas Liberica — bold, smoky, a little wild.', price: 110 },
      { id: 'c2', name: 'Benguet Flat White', text: 'Silky microfoam over a fruity highland Arabica.', price: 160, tag: 'Bestseller' },
      { id: 'c3', name: 'Spanish Latte', text: 'Espresso, milk and a ribbon of condensed milk.', price: 170 },
      { id: 'c4', name: 'Muscovado Cold Brew', text: '18-hour cold brew sweetened with Negros muscovado.', price: 180 },
      { id: 'c5', name: 'Pour-over of the Week', text: 'Single-origin, brewed by hand. Ask what’s on the bar.', price: 190 },
    ],
  },
  {
    value: 'non-coffee',
    label: 'Non-coffee',
    image: iced,
    alt: 'Iced drink with cream in a tall glass',
    items: [
      { id: 'n1', name: 'Tablea Hot Chocolate', text: 'Stone-ground Davao cacao, whisked thick.', price: 150 },
      { id: 'n2', name: 'Ube Milk', text: 'Purple yam, fresh milk, a pinch of salt. Hot or iced.', price: 160, tag: 'New' },
      { id: 'n3', name: 'Calamansi Honey Soda', text: 'Fresh-squeezed calamansi, wild honey, sparkling water.', price: 130 },
      { id: 'n4', name: 'Matcha Latte', text: 'Ceremonial-grade matcha with oat or fresh milk.', price: 170 },
    ],
  },
  {
    value: 'pastries',
    label: 'Pastries',
    image: croissants,
    alt: 'Golden croissants on a baking tray',
    items: [
      { id: 'p1', name: 'Butter Croissant', text: 'Baked every morning; gone by noon.', price: 95 },
      { id: 'p2', name: 'Ensaymada', text: 'Soft brioche, butter, sugar and grated quezo de bola.', price: 85, tag: 'Bestseller' },
      { id: 'p3', name: 'Ube Cheese Pandesal (3)', text: 'Purple, pillowy and filled with melty cheese.', price: 90 },
      { id: 'p4', name: 'Banana Walnut Loaf', text: 'Made with Lakatan bananas and toasted walnuts.', price: 110 },
    ],
  },
]
const allItems = menu.flatMap((m) => m.items)

const origins = [
  { name: 'Benguet Arabica', place: 'Atok, Benguet', alt: '1,400–1,600 m', notes: 'Citrus, brown sugar, black tea', roast: 'Light–medium' },
  { name: 'Batangas Barako', place: 'Lipa, Batangas', alt: '300–600 m', notes: 'Dark chocolate, smoke, jackfruit', roast: 'Medium–dark' },
  { name: 'Sagada Arabica', place: 'Mountain Province', alt: '1,500 m', notes: 'Red berries, honey, cocoa', roast: 'Light' },
]

const hours = [
  ['Monday – Friday', '7:00 AM – 8:00 PM'],
  ['Saturday', '8:00 AM – 9:00 PM'],
  ['Sunday', '8:00 AM – 6:00 PM'],
]
const todayHours = (() => {
  const d = new Date().getDay()
  return hours[d === 0 ? 2 : d === 6 ? 1 : 0][1].replace(/:00/g, '')
})()

export default function CoffeeDemo() {
  const pal = palettes.coffee
  const [bag, setBag] = useState<Record<string, number>>({})
  const [open, setOpen] = useState(false)
  const [when, setWhen] = useState<'asap' | '30' | '60'>('asap')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [err, setErr] = useState<Record<string, string>>({})
  const [done, setDone] = useState<string | null>(null)

  const lines = Object.entries(bag).filter(([, q]) => q > 0).map(([id, qty]) => ({ item: allItems.find((i) => i.id === id)!, qty }))
  const count = lines.reduce((n, l) => n + l.qty, 0)
  const total = lines.reduce((s, l) => s + l.qty * l.item.price, 0)
  const add = (id: string) => setBag((b) => ({ ...b, [id]: Math.min(10, (b[id] ?? 0) + 1) }))

  const place = () => {
    const e: Record<string, string> = {}
    if (!name.trim()) e.name = 'Please enter your name.'
    if (!/^(\+?63|0)9\d{2}\s?\d{3}\s?\d{4}$/.test(phone.replace(/-/g, ' ').trim())) e.phone = 'Use a PH mobile number, e.g. 0917 123 4567.'
    if (!lines.length) e.bag = 'Add something from the menu first.'
    setErr(e)
    if (Object.keys(e).length) return
    setDone(makeCode('BB'))
    setBag({})
  }

  return (
    <DemoShell
      slug="coffee"
      getList={[
        'A menu you can update from your phone — prices, specials, sold-out items',
        'Pickup ordering so regulars skip the line',
        'Your story, hours and a map, so new customers find you',
        'Fast, mobile-first pages that look great when shared on Facebook',
      ]}
    >
      <div id="top" />
      <DemoNav
        brand="Bukid Brew"
        mark={<LuCoffee aria-hidden="true" style={{ color: 'var(--d-primary)' }} />}
        links={[
          { href: '#menu', label: 'Menu' },
          { href: '#story', label: 'Our story' },
          { href: '#beans', label: 'Beans' },
          { href: '#visit', label: 'Visit' },
        ]}
        right={
          <Button variant="demoPrimary" onClick={() => { setDone(null); setOpen(true) }}>
            <LuShoppingBag aria-hidden="true" /> Pickup <span className="tabular-nums">({count})</span>
          </Button>
        }
      />

      <section className="relative isolate overflow-hidden text-white" aria-labelledby="hero-h">
        <img src={hero} alt="Espresso machine and grinder under a chalkboard menu" fetchPriority="high" className="absolute inset-0 -z-10 size-full object-cover" />
        <div aria-hidden="true" className="absolute inset-0 -z-10" style={{ background: 'linear-gradient(0deg, rgba(20,12,6,.86) 0%, rgba(20,12,6,.6) 40%, rgba(20,12,6,.3) 75%, rgba(20,12,6,.3) 100%)' }} />
        <div className="wrap flex min-h-[580px] flex-col justify-between gap-16 py-8 md:min-h-[700px] md:py-10" style={{ textShadow: '0 1px 12px rgba(0,0,0,.45)' }}>
          <p className="self-start rounded-full px-4 py-2 text-[14px] font-semibold" style={{ background: 'rgba(255,255,255,.14)', textShadow: 'none', backdropFilter: 'blur(6px)' }}>
            <LuClock aria-hidden="true" className="mr-2 inline" /> Open today · {todayHours}
          </p>
          <div>
            <p className="text-[13px] font-semibold tracking-[0.18em] uppercase">Local beans · Baguio City</p>
            <h1 id="hero-h" className="mt-3 max-w-[13ch] text-[clamp(48px,9.5vw,120px)] leading-[0.92] font-bold">Coffee from the farms up the road.</h1>
            <div className="mt-8 grid grid-cols-1 gap-6 border-t pt-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end" style={{ borderColor: 'rgba(255,255,255,.35)' }}>
              <p className="max-w-[46ch] text-[17px] md:text-[18px]">We roast Benguet and Batangas beans in small batches and pour them for you, seven days a week.</p>
              <div className="flex flex-wrap gap-3" style={{ textShadow: 'none' }}>
                <Button asChild variant="demoPrimary" size="lg">
                  <a href="#menu">Order for pickup</a>
                </Button>
                <Button asChild variant="demoSecondary" size="lg" bg="transparent" color="white" borderColor="white">
                  <a href="#visit">Find us</a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Menu */}
      <DemoSection id="menu">
        <DemoHeading eyebrow="Menu" title="What we’re pouring" text="Tap + to add to a pickup order. Oat milk +₱30. Extra shot +₱40." />
        <Tabs.Root defaultValue="coffee" mt="6" variant="plain" lazyMount={false}>
          <Tabs.List gap="2" flexWrap="wrap" bg="transparent">
            {menu.map((m) => (
              <Tabs.Trigger
                key={m.value}
                value={m.value}
                minH="44px"
                px="5"
                fontSize="16px"
                fontWeight="600"
                fontFamily="var(--d-font)"
                borderWidth="1.5px"
                borderColor="var(--d-line)"
                borderRadius="var(--d-radius)"
                color="var(--d-fg)"
                bg="var(--d-surface)"
                _selected={{ bg: 'var(--d-fg)', color: 'var(--d-bg)', borderColor: 'var(--d-fg)' }}
                _focusVisible={{ outline: '2px solid var(--d-primary)', outlineOffset: '2px' }}
              >
                {m.label}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
          {menu.map((m) => (
            <Tabs.Content key={m.value} value={m.value} pt="6">
              <div className="grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
                <img src={m.image} alt={m.alt} loading="lazy" className="aspect-[4/5] w-full object-cover md:sticky md:top-[calc(var(--demo-nav-h,64px)+24px)] md:transition-[top] md:duration-300" style={{ borderRadius: 'var(--d-radius)' }} />
                <ul className="divide-y" style={{ borderColor: 'var(--d-line)' }}>
                  {m.items.map((i) => (
                    <li key={i.id} className="flex items-start justify-between gap-4 py-4" style={{ borderColor: 'var(--d-line)' }}>
                      <div>
                        <p className="text-[18px] font-semibold">
                          {i.name}
                          {i.tag && (
                            <span className="ml-2 inline-block px-2 py-0.5 align-middle text-[12px] font-semibold" style={{ background: 'var(--d-accent)', color: '#fff', borderRadius: '999px' }}>
                              {i.tag}
                            </span>
                          )}
                        </p>
                        <p className="text-[15px]" style={{ color: 'var(--d-muted)' }}>{i.text}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <span className="font-semibold tabular-nums">{peso(i.price)}</span>
                        <Button variant="demoSecondary" px="0" w="44px" onClick={() => add(i.id)} aria-label={`Add ${i.name} to pickup order`}>
                          <LuPlus aria-hidden="true" />
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </Tabs.Content>
          ))}
        </Tabs.Root>
        {count > 0 && (
          <div className="sticky bottom-4 z-30 mt-6 flex justify-center">
            <Button variant="demoPrimary" size="lg" onClick={() => { setDone(null); setOpen(true) }}>
              <LuShoppingBag aria-hidden="true" /> Review pickup order · {count} · {peso(total)}
            </Button>
          </div>
        )}
      </DemoSection>

      {/* Story */}
      <DemoSection id="story" tone="surface">
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2">
          <div>
            <DemoHeading eyebrow="Our story" title="A barista, a farmer’s daughter and one secondhand roaster." />
            <p className="mt-4" style={{ color: 'var(--d-muted)' }}>
              Bukid means “farm”. We started in 2019 with a 1-kilo roaster in a garage, buying directly from families in Atok and Lipa. We still do — every bag tells you who grew it.
            </p>
            <p className="mt-3" style={{ color: 'var(--d-muted)' }}>Today we roast twice a week and pay farmers above the local buying price, so the next harvest is even better.</p>
          </div>
          <img src={latteArt} alt="Milk being poured into a latte" loading="lazy" className="aspect-[4/3] w-full object-cover" style={{ borderRadius: 'var(--d-radius)' }} />
        </div>
      </DemoSection>

      {/* Origins */}
      <section id="beans" className="relative isolate scroll-mt-20 overflow-hidden" style={{ background: 'var(--d-bg)' }}>
        {/* Faded beans photo behind the whole section; multiply keeps the section's own beige showing through */}
        <img src={beans} alt="" aria-hidden="true" loading="lazy" decoding="async" className="absolute inset-0 -z-10 size-full object-cover opacity-[0.22] mix-blend-multiply" />
        <div aria-hidden="true" className="absolute inset-0 -z-10" style={{ background: 'radial-gradient(ellipse at 30% 50%, color-mix(in srgb, var(--d-bg) 55%, transparent) 0%, transparent 70%)' }} />
        <div className="wrap py-12 md:py-20">
        <div className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)] xl:items-center xl:gap-12">
          <div>
            <DemoHeading eyebrow="Bean origins" title="Grown in the Philippines" text="Three farms, three very different cups. Bags available at the counter (250 g, from ₱420)." />
          </div>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {origins.map((o) => (
              <li key={o.name} className="border p-5" style={{ borderColor: 'var(--d-line)', borderRadius: 'var(--d-radius)', background: 'var(--d-surface)' }}>
                <LuMountain aria-hidden="true" size={22} style={{ color: 'var(--d-accent)' }} />
                <h3 className="mt-2 text-[20px] font-semibold">{o.name}</h3>
                <p className="text-[14px]" style={{ color: 'var(--d-muted)' }}>{o.place}</p>
                <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-[14px]">
                  <dt style={{ color: 'var(--d-muted)' }}>Altitude</dt>
                  <dd className="tabular-nums">{o.alt}</dd>
                  <dt style={{ color: 'var(--d-muted)' }}>Notes</dt>
                  <dd>{o.notes}</dd>
                  <dt style={{ color: 'var(--d-muted)' }}>Roast</dt>
                  <dd>{o.roast}</dd>
                </dl>
              </li>
            ))}
          </ul>
        </div>
        </div>
      </section>

      {/* Visit */}
      <DemoSection id="visit" tone="surface">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <div>
            <DemoHeading eyebrow="Visit" title="Come say hi" />
            <p className="mt-4 flex items-start gap-3">
              <LuMapPin aria-hidden="true" className="mt-1 shrink-0" style={{ color: 'var(--d-primary)' }} />
              <span>
                12 Upper Session Road, Baguio City
                <br />
                <span className="text-[14px]" style={{ color: 'var(--d-muted)' }}>(fictional address for this demo)</span>
              </span>
            </p>
            <h3 className="mt-6 flex items-center gap-2 font-semibold">
              <LuClock aria-hidden="true" style={{ color: 'var(--d-primary)' }} /> Hours
            </h3>
            <dl className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] gap-y-2 border-t pt-3 text-[15px] tabular-nums" style={{ borderColor: 'var(--d-line)' }}>
              {hours.map(([d, h]) => (
                <div key={d} className="contents">
                  <dt>{d}</dt>
                  <dd className="text-right">{h}</dd>
                </div>
              ))}
            </dl>
            <Button asChild variant="demoPrimary" mt="6">
              <a href="https://www.openstreetmap.org/?mlat=16.4115&mlon=120.5975#map=17/16.4115/120.5975" target="_blank" rel="noopener noreferrer">
                Get directions
              </a>
            </Button>
          </div>
          <div className="overflow-hidden border" style={{ borderColor: 'var(--d-line)', borderRadius: 'var(--d-radius)' }}>
            <iframe
              title="Map showing Bukid Brew’s location in Baguio City"
              src="https://www.openstreetmap.org/export/embed.html?bbox=120.5905%2C16.4065%2C120.6045%2C16.4165&layer=mapnik&marker=16.4115%2C120.5975"
              className="block h-[360px] w-full border-0"
              loading="lazy"
            />
          </div>
        </div>
      </DemoSection>

      {/* Pickup order */}
      <DemoDialog
        open={open}
        onOpenChange={setOpen}
        title={done ? 'Order received' : 'Pickup order'}
        palette={pal}
        size="md"
        footer={
          done ? (
            <Button variant="demoPrimary" onClick={() => setOpen(false)}>
              Done
            </Button>
          ) : (
            <>
              <Button variant="demoTertiary" onClick={() => setOpen(false)}>
                Keep browsing
              </Button>
              <Button variant="demoPrimary" onClick={place} disabled={!lines.length}>
                Place order · {peso(total)}
              </Button>
            </>
          )
        }
      >
        {done ? (
          <div className="py-4 text-center">
            <LuCircleCheck aria-hidden="true" size={40} className="mx-auto" style={{ color: 'var(--d-accent)' }} />
            <p className="mt-3 text-[20px] font-semibold">Salamat, {name.split(' ')[0]}!</p>
            <p className="mt-1" style={{ color: 'var(--d-muted)' }}>
              We’ll text you when it’s ready{when === 'asap' ? ' — usually about 10 minutes' : ` for pickup in ${when} minutes`}.
            </p>
            <p className="mt-4 text-[13px] tracking-[0.14em] uppercase" style={{ color: 'var(--d-muted)' }}>Order code</p>
            <p className="text-[28px] font-semibold whitespace-nowrap tabular-nums">{done}</p>
            <p className="mt-3 text-[13px]" style={{ color: 'var(--d-muted)' }}>Demo only — no order was sent.</p>
          </div>
        ) : (
          <div className="grid gap-5">
            {lines.length === 0 ? (
              <p style={{ color: 'var(--d-muted)' }}>Your order is empty. Add drinks and pastries from the menu.</p>
            ) : (
              <ul className="divide-y" style={{ borderColor: 'var(--d-line)' }}>
                {lines.map(({ item, qty }) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 py-3" style={{ borderColor: 'var(--d-line)' }}>
                    <span className="min-w-0">
                      <span className="block font-semibold">{item.name}</span>
                      <span className="text-[14px] tabular-nums" style={{ color: 'var(--d-muted)' }}>{peso(item.price * qty)}</span>
                    </span>
                    <QtyStepper value={qty} min={0} onChange={(n) => setBag((b) => ({ ...b, [item.id]: n }))} label={item.name} />
                  </li>
                ))}
              </ul>
            )}
            {err.bag && <p className="text-[14px] font-semibold" role="alert">{err.bag}</p>}
            <ChoiceGroup
              name="when"
              legend="Pickup time"
              value={when}
              onChange={setWhen}
              options={[
                { value: 'asap', label: 'ASAP', hint: '~10 min' },
                { value: '30', label: 'In 30 min' },
                { value: '60', label: 'In 1 hour' },
              ]}
            />
            <TextField label="Name for the cup" required placeholder="Juan dela Cruz" value={name} onChange={(e) => setName(e.target.value)} error={err.name} autoComplete="name" />
            <TextField label="Mobile number" required type="tel" placeholder="0917 123 4567" value={phone} onChange={(e) => setPhone(e.target.value)} error={err.phone} autoComplete="tel" />
            <p className="text-[14px]" style={{ color: 'var(--d-muted)' }}>Pay at the counter when you pick up.</p>
          </div>
        )}
      </DemoDialog>
    </DemoShell>
  )
}
