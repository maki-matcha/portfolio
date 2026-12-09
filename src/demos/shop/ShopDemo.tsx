import '@fontsource-variable/fraunces'
import { Button } from '@chakra-ui/react'
import { useMemo, useState, type ChangeEvent } from 'react'
import { LuShoppingBag, LuTrash2, LuTruck, LuLeaf, LuHandHeart, LuCircleCheck } from 'react-icons/lu'
import hero from '../../assets/demos/shop/hero.webp'
import weaving from '../../assets/demos/shop/weaving.webp'
import { DemoShell, makeCode, peso } from '../DemoShell'
import { ChoiceGroup, DemoDialog, DemoDrawer, DemoHeading, DemoNav, DemoSection, FilterChip, QtyStepper, SelectField, TextField } from '../kit'
import { palettes } from '../palettes'
import { categories, FREE_SHIPPING_OVER, priceBands, products, SHIPPING_FLAT, sortProducts, type Product, type SortKey } from './data'

type Line = { id: string; qty: number }
type Step = 'cart' | 'checkout' | 'done'

export default function ShopDemo() {
  const pal = palettes.shop
  const [cat, setCat] = useState<'All' | (typeof categories)[number]>('All')
  const [band, setBand] = useState<(typeof priceBands)[number]['id']>('all')
  const [sort, setSort] = useState<SortKey>('featured')
  const [detail, setDetail] = useState<Product | null>(null)
  const [detailQty, setDetailQty] = useState(1)
  const [cart, setCart] = useState<Line[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [step, setStep] = useState<Step>('cart')
  const [order, setOrder] = useState<{ code: string; total: number; name: string } | null>(null)
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '', city: '', pay: 'cod' as 'cod' | 'gcash' | 'card' })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const visible = useMemo(() => {
    const b = priceBands.find((x) => x.id === band)!
    return sortProducts(
      products.filter((p) => (cat === 'All' || p.category === cat) && b.test(p.price)),
      sort,
    )
  }, [cat, band, sort])

  const lines = cart.map((l) => ({ ...l, product: products.find((p) => p.id === l.id)! }))
  const count = cart.reduce((n, l) => n + l.qty, 0)
  const subtotal = lines.reduce((s, l) => s + l.qty * l.product.price, 0)
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_OVER ? 0 : SHIPPING_FLAT
  const total = subtotal + shipping

  const add = (id: string, qty = 1) =>
    setCart((c) => (c.some((l) => l.id === id) ? c.map((l) => (l.id === id ? { ...l, qty: Math.min(20, l.qty + qty) } : l)) : [...c, { id, qty }]))
  const setQty = (id: string, qty: number) => setCart((c) => c.map((l) => (l.id === id ? { ...l, qty } : l)))
  const remove = (id: string) => setCart((c) => c.filter((l) => l.id !== id))

  const openCart = () => {
    setStep('cart')
    setCartOpen(true)
  }

  const placeOrder = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Please enter your name.'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Please enter a valid email.'
    if (!/^(\+?63|0)9\d{2}\s?\d{3}\s?\d{4}$/.test(form.phone.replace(/-/g, ' ').trim())) e.phone = 'Use a PH mobile number, e.g. 0917 123 4567.'
    if (!form.address.trim()) e.address = 'Please enter your street address.'
    if (!form.city.trim()) e.city = 'Please enter your city.'
    setErrors(e)
    if (Object.keys(e).length) return
    setOrder({ code: makeCode('HH'), total, name: form.name.split(' ')[0] })
    setCart([])
    setStep('done')
  }

  const f = (k: keyof typeof form) => ({
    value: form[k],
    onChange: (ev: ChangeEvent<HTMLInputElement>) => setForm((s) => ({ ...s, [k]: ev.target.value })),
    error: errors[k],
  })

  return (
    <DemoShell
      slug="shop"
      getList={[
        'A product catalogue you can update yourself — photos, prices, stock',
        'Filters, sorting and a cart that work on any phone',
        'A checkout that collects exactly what you need to ship (COD, GCash or card)',
        'Fast pages and good SEO, so shoppers find you on Google',
      ]}
    >
      <div id="top" />
      <DemoNav
        brand="Habi Home"
        mark={<LuLeaf aria-hidden="true" style={{ color: 'var(--d-primary)' }} />}
        links={[
          { href: '#shop', label: 'Shop' },
          { href: '#story', label: 'Our makers' },
          { href: '#help', label: 'Shipping' },
        ]}
        right={
          <Button variant="demoPrimary" onClick={openCart} aria-label={`Open cart, ${count} item${count === 1 ? '' : 's'}`}>
            <LuShoppingBag aria-hidden="true" /> Cart <span className="tabular-nums">({count})</span>
          </Button>
        }
      />

      <section aria-labelledby="hero-h">
        <div className="wrap pt-12 md:pt-20">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-end lg:gap-12">
            <div>
              <p className="text-[13px] font-semibold tracking-[0.18em] uppercase" style={{ color: 'var(--d-accent)' }}>Handwoven in the Philippines</p>
              <h1 id="hero-h" className="mt-3 text-[clamp(44px,8vw,100px)] leading-[0.96] font-bold">
                Made by hand,
                <br />
                <em className="font-normal">made to last.</em>
              </h1>
            </div>
            <div className="lg:pb-3">
              <p className="max-w-[42ch] text-[17px]" style={{ color: 'var(--d-muted)' }}>Baskets, textiles and clay from Filipino makers — chosen for homes that like things simple and warm.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild variant="demoPrimary" size="lg">
                  <a href="#shop">Shop the collection</a>
                </Button>
                <Button asChild variant="demoSecondary" size="lg">
                  <a href="#story">Meet the makers</a>
                </Button>
              </div>
            </div>
          </div>
        </div>
        <figure className="wrap mt-10 pb-8 md:mt-14 md:pb-10">
          <img src={hero} alt="A calm living room with a sofa and woven textures" fetchPriority="high" className="aspect-[4/3] w-full object-cover sm:aspect-[16/9] lg:aspect-[21/9]" style={{ borderRadius: 'var(--d-radius)' }} />
          <figcaption className="mt-3 flex flex-wrap justify-between gap-x-6 gap-y-1 text-[14px]" style={{ color: 'var(--d-muted)' }}>
            <span>The living room edit — abaca, rattan and cotton</span>
            <span>Woven in Bohol · Clay from Ilocos</span>
          </figcaption>
        </figure>
      </section>

      {/* Value strip */}
      <div className="border-y" style={{ borderColor: 'var(--d-line)', background: 'var(--d-surface)' }}>
        <ul className="wrap grid grid-cols-1 gap-3 py-5 text-[15px] md:flex md:items-center md:justify-between md:gap-6">
          {[
            [LuTruck, `Free shipping over ${peso(FREE_SHIPPING_OVER)}`],
            [LuHandHeart, 'Fair pay for every maker'],
            [LuLeaf, 'Natural, local materials'],
          ].map(([Icon, t]) => {
            const I = Icon as typeof LuTruck
            return (
              <li key={t as string} className="flex items-center gap-3">
                <I aria-hidden="true" size={20} style={{ color: 'var(--d-primary)' }} /> {t as string}
              </li>
            )
          })}
        </ul>
      </div>

      {/* Catalogue */}
      <DemoSection id="shop">
        <DemoHeading eyebrow="The collection" title="Shop by room and price" id="shop-h" />
        <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div role="group" aria-label="Category" className="flex flex-wrap gap-2">
            {(['All', ...categories] as const).map((c) => (
              <FilterChip key={c} active={cat === c} onClick={() => setCat(c)}>
                {c}
              </FilterChip>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3 sm:w-[440px]">
            <SelectField id="price" label="Price" value={band} onChange={(v) => setBand(v as typeof band)} options={priceBands.map((b) => ({ value: b.id, label: b.label }))} />
            <SelectField
              id="sort"
              label="Sort by"
              value={sort}
              onChange={(v) => setSort(v as SortKey)}
              options={[
                { value: 'featured', label: 'Featured' },
                { value: 'price-asc', label: 'Price: low to high' },
                { value: 'price-desc', label: 'Price: high to low' },
                { value: 'name', label: 'Name A–Z' },
              ]}
            />
          </div>
        </div>
        <p className="mt-4 text-[14px]" style={{ color: 'var(--d-muted)' }} aria-live="polite">
          {visible.length} {visible.length === 1 ? 'product' : 'products'}
        </p>

        {visible.length === 0 ? (
          <div className="mt-6 border p-8 text-center" style={{ borderColor: 'var(--d-line)' }}>
            <p className="font-semibold">Nothing in that price range yet.</p>
            <Button variant="demoTertiary" mt="2" onClick={() => { setCat('All'); setBand('all') }}>
              Clear filters
            </Button>
          </div>
        ) : (
          <ul className="mt-4 grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((p) => (
              <li key={p.id} className="group flex flex-col">
                <button
                  type="button"
                  onClick={() => { setDetail(p); setDetailQty(1) }}
                  className="relative block aspect-[4/5] overflow-hidden text-left"
                  style={{ borderRadius: 'var(--d-radius)', background: 'var(--d-surface)' }}
                  aria-label={`View ${p.name}`}
                >
                  <img src={p.image} alt={p.alt} loading="lazy" decoding="async" className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                  {p.tag && (
                    <span className="absolute top-3 left-3 px-2.5 py-1 text-[12px] font-semibold" style={{ background: 'var(--d-surface)', color: 'var(--d-fg)', borderRadius: 'var(--d-radius)' }}>
                      {p.tag}
                    </span>
                  )}
                </button>
                <div className="mt-3 flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-[18px] leading-snug font-semibold">{p.name}</h3>
                    <p className="text-[14px]" style={{ color: 'var(--d-muted)' }}>
                      {p.material} · {p.category}
                    </p>
                  </div>
                  <p className="text-[17px] font-semibold tabular-nums">{peso(p.price)}</p>
                </div>
                <div className="mt-3 flex gap-2">
                  <Button variant="demoPrimary" flex="1" onClick={() => add(p.id)}>
                    Add to cart
                  </Button>
                  <Button variant="demoSecondary" onClick={() => { setDetail(p); setDetailQty(1) }}>
                    Details
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </DemoSection>

      {/* Story */}
      <DemoSection id="story" tone="surface">
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2">
          <img src={weaving} alt="Hands weaving a rattan basket" loading="lazy" className="aspect-[4/5] w-full object-cover" style={{ borderRadius: 'var(--d-radius)' }} />
          <div>
            <DemoHeading eyebrow="Our makers" title="Every piece starts with a weaver’s hands." text="We work directly with family workshops from Ilocos to Bicol. They set their prices; we handle photos, packing and shipping, so more of every sale goes back home." />
            <dl className="mt-8 grid grid-cols-3 gap-4 border-t pt-6" style={{ borderColor: 'var(--d-line)' }}>
              {[
                ['14', 'workshops'],
                ['6', 'provinces'],
                ['70%', 'of each sale to makers'],
              ].map(([n, l]) => (
                <div key={l}>
                  <dt className="sr-only">{l}</dt>
                  <dd className="text-[34px] font-semibold tabular-nums" style={{ color: 'var(--d-primary)' }}>{n}</dd>
                  <dd className="text-[14px]" style={{ color: 'var(--d-muted)' }}>{l}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </DemoSection>

      <DemoSection id="help">
        <DemoHeading eyebrow="Shipping & returns" title="Good to know" />
        <ul className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            ['Nationwide delivery', `Metro Manila in 2–3 days, provinces in 3–7 days. ${peso(SHIPPING_FLAT)} flat, free over ${peso(FREE_SHIPPING_OVER)}.`],
            ['Pay how you like', 'Cash on delivery, GCash or card. You only pay once your order is confirmed.'],
            ['Easy returns', 'Changed your mind? Return unused items within 14 days for a full refund.'],
          ].map(([t, d]) => (
            <li key={t} className="border p-5" style={{ borderColor: 'var(--d-line)', borderRadius: 'var(--d-radius)', background: 'var(--d-surface)' }}>
              <h3 className="font-semibold">{t}</h3>
              <p className="mt-1 text-[15px]" style={{ color: 'var(--d-muted)' }}>{d}</p>
            </li>
          ))}
        </ul>
      </DemoSection>

      {/* Product detail */}
      <DemoDialog
        open={!!detail}
        onOpenChange={(o) => !o && setDetail(null)}
        title={detail?.name ?? ''}
        palette={pal}
        size="xl"
        footer={
          detail && (
            <>
              <QtyStepper value={detailQty} onChange={setDetailQty} label={detail.name} />
              <Button
                variant="demoPrimary"
                onClick={() => {
                  add(detail.id, detailQty)
                  setDetail(null)
                  openCart()
                }}
              >
                Add {detailQty} to cart · {peso(detail.price * detailQty)}
              </Button>
            </>
          )
        }
      >
        {detail && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <img src={detail.image} alt={detail.alt} className="aspect-square w-full object-cover" style={{ borderRadius: 'var(--d-radius)' }} />
            <div>
              <p className="text-[24px] font-semibold tabular-nums">{peso(detail.price)}</p>
              <p className="mt-3">{detail.description}</p>
              <dl className="mt-5 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 border-t pt-4 text-[15px]" style={{ borderColor: 'var(--d-line)' }}>
                <dt style={{ color: 'var(--d-muted)' }}>Maker</dt>
                <dd>{detail.maker}</dd>
                <dt style={{ color: 'var(--d-muted)' }}>Material</dt>
                <dd>{detail.material}</dd>
                <dt style={{ color: 'var(--d-muted)' }}>Size</dt>
                <dd>{detail.size}</dd>
              </dl>
            </div>
          </div>
        )}
      </DemoDialog>

      {/* Cart → checkout → confirmation */}
      <DemoDrawer
        open={cartOpen}
        onOpenChange={setCartOpen}
        title={step === 'cart' ? 'Your cart' : step === 'checkout' ? 'Checkout' : 'Order placed'}
        palette={pal}
        footer={
          step === 'cart' && lines.length > 0 ? (
            <>
              <Totals subtotal={subtotal} shipping={shipping} total={total} />
              <Button variant="demoPrimary" onClick={() => setStep('checkout')}>
                Checkout · {peso(total)}
              </Button>
            </>
          ) : step === 'checkout' ? (
            <>
              <Totals subtotal={subtotal} shipping={shipping} total={total} />
              <Button variant="demoPrimary" onClick={placeOrder}>
                Place order · {peso(total)}
              </Button>
              <Button variant="demoTertiary" onClick={() => setStep('cart')}>
                Back to cart
              </Button>
            </>
          ) : step === 'done' ? (
            <Button variant="demoPrimary" onClick={() => setCartOpen(false)}>
              Keep shopping
            </Button>
          ) : null
        }
      >
        {step === 'cart' &&
          (lines.length === 0 ? (
            <div className="py-10 text-center">
              <LuShoppingBag aria-hidden="true" size={32} className="mx-auto" style={{ color: 'var(--d-muted)' }} />
              <p className="mt-3 font-semibold">Your cart is empty.</p>
              <Button variant="demoTertiary" mt="2" onClick={() => setCartOpen(false)}>
                Browse the collection
              </Button>
            </div>
          ) : (
            <ul className="divide-y" style={{ borderColor: 'var(--d-line)' }}>
              {lines.map((l) => (
                <li key={l.id} className="grid grid-cols-[64px_minmax(0,1fr)] gap-3 py-4" style={{ borderColor: 'var(--d-line)' }}>
                  <img src={l.product.image} alt="" className="size-16 object-cover" style={{ borderRadius: 'calc(min(var(--d-radius), 8px))' }} />
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold">{l.product.name}</p>
                      <p className="font-semibold tabular-nums">{peso(l.product.price * l.qty)}</p>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <QtyStepper value={l.qty} onChange={(n) => setQty(l.id, n)} label={l.product.name} />
                      <Button variant="demoTertiary" onClick={() => remove(l.id)} aria-label={`Remove ${l.product.name}`}>
                        <LuTrash2 aria-hidden="true" /> Remove
                      </Button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ))}

        {step === 'checkout' && (
          <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); placeOrder() }} noValidate>
            <TextField label="Full name" required placeholder="Juan dela Cruz" autoComplete="name" {...f('name')} />
            <TextField label="Email" required type="email" placeholder="juan@example.com" autoComplete="email" {...f('email')} />
            <TextField label="Mobile number" required type="tel" placeholder="0917 123 4567" autoComplete="tel" {...f('phone')} />
            <TextField label="Street address" required placeholder="123 Mabini St., Brgy. San Roque" autoComplete="street-address" {...f('address')} />
            <TextField label="City / municipality" required placeholder="Quezon City" autoComplete="address-level2" {...f('city')} />
            <ChoiceGroup
              name="pay"
              legend="Payment"
              value={form.pay}
              onChange={(v) => setForm((s) => ({ ...s, pay: v }))}
              options={[
                { value: 'cod', label: 'Cash on delivery' },
                { value: 'gcash', label: 'GCash', hint: 'Demo — no payment taken' },
                { value: 'card', label: 'Card', hint: 'Demo — no payment taken' },
              ]}
            />
            <button type="submit" hidden />
          </form>
        )}

        {step === 'done' && order && (
          <div className="py-6 text-center">
            <LuCircleCheck aria-hidden="true" size={40} className="mx-auto" style={{ color: 'var(--d-primary)' }} />
            <p className="mt-3 text-[22px] font-semibold">Salamat, {order.name}!</p>
            <p className="mt-1" style={{ color: 'var(--d-muted)' }}>
              Your order is confirmed. We’ll email you when it ships.
            </p>
            <div className="mt-5 inline-block border px-5 py-3 text-left" style={{ borderColor: 'var(--d-line)', borderRadius: 'calc(min(var(--d-radius), 10px))' }}>
              <p className="text-[13px] tracking-[0.12em] uppercase" style={{ color: 'var(--d-muted)' }}>Order number</p>
              <p className="text-[22px] font-semibold whitespace-nowrap tabular-nums">{order.code}</p>
              <p className="mt-1 text-[15px] tabular-nums">Total {peso(order.total)}</p>
            </div>
            <p className="mt-4 text-[13px]" style={{ color: 'var(--d-muted)' }}>Demo only — no order was sent and nothing was charged.</p>
          </div>
        )}
      </DemoDrawer>
    </DemoShell>
  )
}

function Totals({ subtotal, shipping, total }: { subtotal: number; shipping: number; total: number }) {
  return (
    <dl className="grid grid-cols-[minmax(0,1fr)_auto] gap-y-1 text-[15px] tabular-nums">
      <dt>Subtotal</dt>
      <dd className="text-right">{peso(subtotal)}</dd>
      <dt>Shipping</dt>
      <dd className="text-right">{shipping === 0 ? 'Free' : peso(shipping)}</dd>
      <dt className="text-[17px] font-semibold">Total</dt>
      <dd className="text-right text-[17px] font-semibold">{peso(total)}</dd>
    </dl>
  )
}
