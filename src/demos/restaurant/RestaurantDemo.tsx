import '@fontsource-variable/nunito'
import { Button } from '@chakra-ui/react'
import { useState, type ChangeEvent } from 'react'
import { LuBike, LuCircleCheck, LuShoppingBasket, LuStore, LuTrash2, LuUtensils } from 'react-icons/lu'
import hero from '../../assets/demos/restaurant/hero.webp'
import eating from '../../assets/demos/restaurant/eating.webp'
import kamayan from '../../assets/demos/restaurant/gulay.webp'
import bulalo from '../../assets/demos/restaurant/bowl.webp'
import lechon from '../../assets/demos/restaurant/green-plate.webp'
import humba from '../../assets/demos/restaurant/pork-egg.webp'
import inasal from '../../assets/demos/restaurant/chicken-egg.webp'
import lumpia from '../../assets/demos/restaurant/lumpia.webp'
import sinigang from '../../assets/demos/restaurant/sinigang.webp'
import bulanglang from '../../assets/demos/restaurant/bulanglang.webp'
import maruya from '../../assets/demos/restaurant/maruya.webp'
import tapsilog from '../../assets/demos/restaurant/tapsilog.webp'
import calamansi from '../../assets/demos/restaurant/calamansi.webp'
import sago from '../../assets/demos/restaurant/sago.webp'
import { DemoShell, makeCode, peso } from '../DemoShell'
import { ChoiceGroup, DemoDialog, DemoHeading, DemoNav, DemoSection, QtyStepper, TextField } from '../kit'
import { palettes } from '../palettes'

type Dish = { id: string; name: string; text: string; price: number; image?: string; alt?: string; serves?: string; tag?: string }
const categories: { id: string; label: string; dishes: Dish[] }[] = [
  {
    id: 'ulam',
    label: 'Ulam',
    dishes: [
      { id: 'u1', name: 'Lola’s Humba', text: 'Pork belly braised low and slow in soy, vinegar, muscovado and star anise, with eggs.', price: 285, image: humba, alt: 'Braised pork belly with eggs', serves: '1–2', tag: 'Lola’s pick' },
      { id: 'u2', name: 'Lechon Kawali', text: 'Crisp-skinned pork belly with liver sauce and atchara.', price: 295, image: lechon, alt: 'Crispy fried pork belly pieces', serves: '1–2' },
      { id: 'u3', name: 'Chicken Inasal Silog', text: 'Annatto-basted grilled chicken, garlic rice and a fried egg.', price: 215, image: inasal, alt: 'Grilled chicken with rice and a fried egg', serves: '1' },
      { id: 'u4', name: 'Tapsilog', text: 'Sweet-cured beef tapa, garlic rice and a sunny-side-up egg.', price: 225, image: tapsilog, alt: 'Beef tapa with garlic rice and a fried egg', serves: '1' },
    ],
  },
  {
    id: 'sabaw',
    label: 'Sabaw',
    dishes: [
      { id: 's1', name: 'Bulalo', text: 'Beef shank and marrow simmered for six hours with corn and pechay.', price: 420, image: bulalo, alt: 'Beef bone marrow soup with corn and vegetables', serves: '2–3', tag: 'Bestseller' },
      { id: 's2', name: 'Sinigang na Isda', text: 'Fish in a sour tamarind broth with tomatoes, radish and sitaw.', price: 365, image: sinigang, alt: 'Fish and vegetables in an orange sour broth', serves: '2' },
      { id: 's3', name: 'Bulanglang', text: 'Lola’s Batangas vegetable soup — squash, kangkong, okra and tomatoes.', price: 195, image: bulanglang, alt: 'Vegetables simmering in a tomato broth', serves: '2' },
    ],
  },
  {
    id: 'gulay',
    label: 'Merienda',
    dishes: [
      { id: 'g1', name: 'Lumpiang Gulay (6)', text: 'Crisp vegetable spring rolls with sweet-sour vinegar dip.', price: 145, image: lumpia, alt: 'Vegetable spring rolls on a banana leaf' },
      { id: 'g3', name: 'Maruya (4)', text: 'Saba banana fritters rolled in brown sugar. Best while warm.', price: 90, image: maruya, alt: 'Fried banana fritters with sugar on a plate' },
    ],
  },
  {
    id: 'salo',
    label: 'Salo-salo sets',
    dishes: [
      { id: 'k1', name: 'Kamayan for 4', text: 'Grilled fish, liempo, longganisa, salted egg, tomatoes, ensalada and rice on banana leaves.', price: 1450, image: kamayan, alt: 'Filipino feast laid out on banana leaves', serves: '4', tag: 'For groups' },
    ],
  },
  {
    id: 'drinks',
    label: 'Drinks',
    dishes: [
      { id: 'x2', name: 'Calamansi Juice', text: 'Freshly squeezed, lightly sweet, over lots of ice.', price: 70, image: calamansi, alt: 'Glass of citrus juice with fresh limes' },
      { id: 'x3', name: 'Sago’t Gulaman', text: 'Brown-sugar syrup, pearls and jelly over ice.', price: 65, image: sago, alt: 'Iced drink with jelly in a cup' },
    ],
  },
]
const dishes = categories.flatMap((c) => c.dishes)
const DELIVERY_FEE = 60
const MIN_DELIVERY = 400

export default function RestaurantDemo() {
  const pal = palettes.restaurant
  const [order, setOrder] = useState<Record<string, number>>({})
  const [mode, setMode] = useState<'pickup' | 'delivery'>('delivery')
  const [form, setForm] = useState({ name: '', phone: '', street: '', barangay: '', landmark: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [review, setReview] = useState(false)
  const [done, setDone] = useState<{ code: string; eta: string } | null>(null)

  const lines = dishes.filter((d) => (order[d.id] ?? 0) > 0).map((d) => ({ dish: d, qty: order[d.id] }))
  const count = lines.reduce((n, l) => n + l.qty, 0)
  const subtotal = lines.reduce((s, l) => s + l.qty * l.dish.price, 0)
  const fee = mode === 'delivery' && subtotal > 0 ? DELIVERY_FEE : 0
  const total = subtotal + fee
  const belowMin = mode === 'delivery' && subtotal > 0 && subtotal < MIN_DELIVERY

  const setQty = (id: string, q: number) => setOrder((o) => ({ ...o, [id]: q }))
  const field = (k: keyof typeof form) => ({
    value: form[k],
    onChange: (e: ChangeEvent<HTMLInputElement>) => setForm((s) => ({ ...s, [k]: e.target.value })),
    error: errors[k],
  })

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Please enter your name.'
    if (!/^(\+?63|0)9\d{2}\s?\d{3}\s?\d{4}$/.test(form.phone.replace(/-/g, ' ').trim())) e.phone = 'Use a PH mobile number, e.g. 0917 123 4567.'
    if (mode === 'delivery') {
      if (!form.street.trim()) e.street = 'Please enter your street address.'
      if (!form.barangay.trim()) e.barangay = 'Please enter your barangay.'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const OrderPanel = (
    <div className="border p-5" style={{ borderColor: 'var(--d-line)', borderRadius: 'var(--d-radius)', background: 'var(--d-surface)' }}>
      <h3 className="flex items-center gap-2 text-[20px] font-extrabold">
        <LuShoppingBasket aria-hidden="true" /> Your order
      </h3>
      {lines.length === 0 ? (
        <p className="mt-3 text-[15px]" style={{ color: 'var(--d-muted)' }}>Nothing yet — add a dish to get started.</p>
      ) : (
        <ul className="mt-3 divide-y" style={{ borderColor: 'var(--d-line)' }}>
          {lines.map(({ dish, qty }) => (
            <li key={dish.id} className="py-3" style={{ borderColor: 'var(--d-line)' }}>
              <div className="flex justify-between gap-3">
                <span className="font-semibold">{dish.name}</span>
                <span className="font-semibold tabular-nums">{peso(dish.price * qty)}</span>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <QtyStepper value={qty} min={1} onChange={(n) => setQty(dish.id, n)} label={dish.name} />
                <Button variant="demoTertiary" onClick={() => setQty(dish.id, 0)} aria-label={`Remove ${dish.name}`}>
                  <LuTrash2 aria-hidden="true" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-4">
        <ChoiceGroup
          name="mode"
          legend="How do you want it?"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'delivery', label: 'Delivery', hint: `${peso(DELIVERY_FEE)} · 35–50 min` },
            { value: 'pickup', label: 'Pickup', hint: 'Free · ready in 20 min' },
          ]}
        />
      </div>
      <dl className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] gap-y-1 border-t pt-3 text-[15px] tabular-nums" style={{ borderColor: 'var(--d-line)' }}>
        <dt>Subtotal</dt>
        <dd className="text-right">{peso(subtotal)}</dd>
        <dt>{mode === 'delivery' ? 'Delivery fee' : 'Pickup'}</dt>
        <dd className="text-right">{fee ? peso(fee) : 'Free'}</dd>
        <dt className="text-[18px] font-extrabold">Total</dt>
        <dd className="text-right text-[18px] font-extrabold">{peso(total)}</dd>
      </dl>
      {belowMin && <p className="mt-2 text-[14px] font-semibold" role="status">Delivery minimum is {peso(MIN_DELIVERY)} — add {peso(MIN_DELIVERY - subtotal)} more, or switch to pickup.</p>}
      <Button variant="demoPrimary" w="full" mt="4" disabled={!lines.length || belowMin} onClick={() => { setDone(null); setReview(true) }}>
        Checkout · {peso(total)}
      </Button>
    </div>
  )

  return (
    <DemoShell
      slug="restaurant"
      getList={[
        'Online ordering for pickup and delivery — no third-party commission',
        'A menu with photos you can change any day (sold out? one tap)',
        'Orders arrive in one place, with the customer’s address and phone',
        'Works beautifully on the phones your customers already use',
      ]}
    >
      <div id="top" />
      <DemoNav
        brand="Kusina ni Lola"
        mark={<LuUtensils aria-hidden="true" style={{ color: 'var(--d-primary)' }} />}
        links={[
          { href: '#menu', label: 'Menu' },
          { href: '#about', label: 'About Lola' },
        ]}
        right={
          <Button asChild variant="demoPrimary">
            <a href="#order-panel">
              <LuShoppingBasket aria-hidden="true" /> Order <span className="tabular-nums">({count})</span>
            </a>
          </Button>
        }
      />

      <section className="relative isolate overflow-hidden" aria-labelledby="hero-h" style={{ background: 'var(--d-primary)', color: 'var(--d-on-primary)' }}>
        <div className="relative lg:absolute lg:inset-y-0 lg:right-0 lg:w-[54%]">
          <img src={hero} alt="Grilled fish, rice, salted eggs and vegetables on banana leaves" fetchPriority="high" className="h-64 w-full object-cover sm:h-80 lg:h-full lg:[clip-path:polygon(16%_0,100%_0,100%_100%,0_100%)]" />
          <p className="absolute right-5 bottom-5 flex size-28 rotate-[-8deg] flex-col items-center justify-center rounded-full text-center text-[13px] leading-tight font-bold md:size-32 lg:right-10 lg:bottom-10" style={{ background: 'var(--d-accent)', color: 'var(--d-fg)' }}>
            <span className="text-[22px] leading-none md:text-[26px]">10 AM</span>
            <span className="mt-1">fresh daily
              <br />until sold out</span>
          </p>
        </div>
        <div className="wrap py-12 md:py-16 lg:flex lg:min-h-[600px] lg:items-center">
          <div className="lg:max-w-[44%]">
            <p className="text-[13px] font-semibold tracking-[0.18em] uppercase" style={{ color: 'var(--d-accent)' }}>Filipino home cooking · Pasig City</p>
            <h1 id="hero-h" className="mt-3 text-[clamp(40px,6.5vw,76px)] leading-[1] font-bold">Luto ni Lola, delivered warm.</h1>
            <p className="mt-4 max-w-[40ch] text-[17px] md:text-[18px]" style={{ opacity: 0.92 }}>The ulam you grew up with, cooked the slow way every morning. Order for pickup or delivery.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild variant="demoPrimary" size="lg" bg="var(--d-accent)" color="var(--d-fg)" borderColor="var(--d-accent)">
                <a href="#menu">Order now</a>
              </Button>
              <Button asChild variant="demoSecondary" size="lg" bg="transparent" color="white" borderColor="white">
                <a href="#about">Our story</a>
              </Button>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[15px]" style={{ opacity: 0.92 }}>
              <li className="flex items-center gap-2"><LuBike aria-hidden="true" /> Delivery in 35–50 min</li>
              <li className="flex items-center gap-2"><LuStore aria-hidden="true" /> Pickup in 20 min</li>
            </ul>
          </div>
        </div>
      </section>

      <DemoSection id="menu">
        <DemoHeading eyebrow="Menu" title="Today’s kusina" text="Every ulam comes with garlic rice. Cooked fresh daily from 10 AM until sold out." />
        <nav aria-label="Menu categories" className="sticky top-[var(--demo-nav-h,64px)] z-20 transition-[top] duration-300 motion-reduce:transition-none -mx-5 mt-6 overflow-x-auto border-y px-5 py-2 md:mx-0 md:rounded-[var(--d-radius)] md:border md:px-3" style={{ background: 'var(--d-bg)', borderColor: 'var(--d-line)' }}>
          <ul className="flex gap-2 whitespace-nowrap">
            {categories.map((c) => (
              <li key={c.id}>
                <a href={`#cat-${c.id}`} className="inline-flex min-h-10 items-center rounded-full px-4 text-[15px] font-bold hover:underline">
                  {c.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-12">
            {categories.map((c) => (
              <section key={c.id} id={`cat-${c.id}`} aria-labelledby={`h-${c.id}`} className="scroll-mt-36">
                <h3 id={`h-${c.id}`} className="text-[26px] font-extrabold">{c.label}</h3>
                <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {c.dishes.map((d) => {
                    const q = order[d.id] ?? 0
                    return (
                      <li key={d.id} className="flex flex-col overflow-hidden border" style={{ borderColor: 'var(--d-line)', borderRadius: 'var(--d-radius)', background: 'var(--d-surface)' }}>
                        {d.image && <img src={d.image} alt={d.alt} loading="lazy" decoding="async" className="aspect-[16/10] w-full object-cover" />}
                        <div className="flex flex-1 flex-col p-4">
                          <div className="flex items-start justify-between gap-3">
                            <p className="text-[18px] font-extrabold">{d.name}</p>
                            <p className="font-extrabold tabular-nums">{peso(d.price)}</p>
                          </div>
                          {d.tag && (
                            <span className="mt-1 inline-block self-start rounded-full px-2.5 py-0.5 text-[12px] font-bold" style={{ background: 'var(--d-accent)', color: 'var(--d-fg)' }}>
                              {d.tag}
                            </span>
                          )}
                          <p className="mt-1 text-[15px]" style={{ color: 'var(--d-muted)' }}>{d.text}</p>
                          {d.serves && <p className="mt-1 text-[13px] font-semibold" style={{ color: 'var(--d-muted)' }}>Good for {d.serves}</p>}
                          <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                            {q === 0 ? (
                              <Button variant="demoPrimary" onClick={() => setQty(d.id, 1)}>
                                Add to order
                              </Button>
                            ) : (
                              <>
                                <QtyStepper value={q} min={0} onChange={(n) => setQty(d.id, n)} label={d.name} />
                                <span className="text-[14px] font-semibold" style={{ color: 'var(--d-primary)' }}>In your order</span>
                              </>
                            )}
                          </div>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </section>
            ))}
            {/* Mobile order bar: pinned only while browsing dishes */}
            {count > 0 && (
              <div className="sticky bottom-3 z-30 lg:hidden">
                <Button asChild variant="demoPrimary" w="full" size="lg">
                  <a href="#order-panel">
                    View order · {count} {count === 1 ? 'item' : 'items'} · {peso(total)}
                  </a>
                </Button>
              </div>
            )}
          </div>
          <aside id="order-panel" aria-label="Your order" className="scroll-mt-24 lg:sticky lg:top-[calc(var(--demo-nav-h,64px)+24px)] lg:self-start lg:transition-[top] lg:duration-300">
            {OrderPanel}
          </aside>
        </div>
      </DemoSection>

      <DemoSection id="about" tone="surface">
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2">
          <img src={eating} alt="Hands sharing a boodle feast of rice and grilled fish" loading="lazy" className="aspect-[4/3] w-full object-cover" style={{ borderRadius: 'var(--d-radius)' }} />
          <div>
            <DemoHeading eyebrow="About Lola" title="Recipes from a Batangas kitchen, since 1987." />
            <p className="mt-4" style={{ color: 'var(--d-muted)' }}>
              Lola Remy cooked for every fiesta on her street. Her grandkids run the kitchen now, with her recipe notebook taped to the wall. Nothing is reheated from yesterday.
            </p>
          </div>
        </div>
      </DemoSection>

      {/* Checkout */}
      <DemoDialog
        open={review}
        onOpenChange={setReview}
        title={done ? 'Order placed!' : mode === 'delivery' ? 'Delivery details' : 'Pickup details'}
        palette={pal}
        size="md"
        footer={
          done ? (
            <Button variant="demoPrimary" onClick={() => setReview(false)}>
              Back to menu
            </Button>
          ) : (
            <>
              <Button variant="demoTertiary" onClick={() => setReview(false)}>
                Edit order
              </Button>
              <Button
                variant="demoPrimary"
                onClick={() => {
                  if (!validate()) return
                  setDone({ code: makeCode('KL'), eta: mode === 'delivery' ? '35–50 minutes' : '20 minutes' })
                  setOrder({})
                }}
              >
                Place order · {peso(total)}
              </Button>
            </>
          )
        }
      >
        {done ? (
          <div className="py-4 text-center">
            <LuCircleCheck aria-hidden="true" size={42} className="mx-auto" style={{ color: 'var(--d-primary)' }} />
            <p className="mt-3 text-[20px] font-extrabold">Salamat, {form.name.split(' ')[0]}!</p>
            <p className="mt-1" style={{ color: 'var(--d-muted)' }}>
              {mode === 'delivery' ? `Your food is on its way in about ${done.eta}.` : `Your order will be ready in about ${done.eta}.`} We’ll text {form.phone} with updates.
            </p>
            <p className="mt-4 text-[13px] tracking-[0.14em] uppercase" style={{ color: 'var(--d-muted)' }}>Order number</p>
            <p className="text-[28px] font-extrabold whitespace-nowrap tabular-nums">{done.code}</p>
            <p className="mt-3 text-[13px]" style={{ color: 'var(--d-muted)' }}>Demo only — no order was sent. Pay cash or GCash on {mode === 'delivery' ? 'delivery' : 'pickup'}.</p>
          </div>
        ) : (
          <form className="grid gap-4" noValidate onSubmit={(e) => e.preventDefault()}>
            <p className="flex items-center gap-2 font-semibold">
              {mode === 'delivery' ? <LuBike aria-hidden="true" /> : <LuStore aria-hidden="true" />}
              {mode === 'delivery' ? `Delivery · ${peso(DELIVERY_FEE)}` : 'Pickup at 8 Kapitolyo St., Pasig (fictional)'}
            </p>
            <ul className="border-y py-2 text-[15px]" style={{ borderColor: 'var(--d-line)' }}>
              {lines.map(({ dish, qty }) => (
                <li key={dish.id} className="flex justify-between gap-3 py-1 tabular-nums">
                  <span>
                    {qty} × {dish.name}
                  </span>
                  <span>{peso(qty * dish.price)}</span>
                </li>
              ))}
              <li className="flex justify-between gap-3 py-1 font-extrabold tabular-nums">
                <span>Total</span>
                <span>{peso(total)}</span>
              </li>
            </ul>
            <TextField label="Full name" required placeholder="Juan dela Cruz" autoComplete="name" {...field('name')} />
            <TextField label="Mobile number" required type="tel" placeholder="0917 123 4567" autoComplete="tel" {...field('phone')} />
            {mode === 'delivery' && (
              <>
                <TextField label="House no. & street" required placeholder="45 Sampaguita St." autoComplete="address-line1" {...field('street')} />
                <TextField label="Barangay" required placeholder="Brgy. Kapitolyo" {...field('barangay')} />
                <TextField label="Landmark (optional)" placeholder="Green gate beside the sari-sari store" {...field('landmark')} />
              </>
            )}
          </form>
        )}
      </DemoDialog>
    </DemoShell>
  )
}
