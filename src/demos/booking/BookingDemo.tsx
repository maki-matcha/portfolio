import '@fontsource-variable/jost'
import { Button } from '@chakra-ui/react'
import { useMemo, useState, type ChangeEvent } from 'react'
import { LuCalendarCheck, LuClock, LuScissors, LuSparkles, LuUser } from 'react-icons/lu'
import hero from '../../assets/demos/booking/hero.webp'
import { DemoShell, makeCode, peso } from '../DemoShell'
import { DemoHeading, DemoNav, DemoSection, FilterChip, TextField } from '../kit'
import { Calendar } from './Calendar'
import { CLOSE, CLOSED_WEEKDAY, dateKey, isTaken, OPEN, services, staff, toLabel, type Area } from './data'

const STEP_LABELS = ['Service', 'Stylist', 'Date & time', 'Your details']

export default function BookingDemo() {
  const [area, setArea] = useState<'All' | Area>('All')
  const [serviceId, setServiceId] = useState<string | null>(null)
  const [staffId, setStaffId] = useState<string>('any')
  const [date, setDate] = useState<Date | null>(null)
  const [slot, setSlot] = useState<number | null>(null)
  const [form, setForm] = useState({ name: '', phone: '', email: '', notes: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [booking, setBooking] = useState<{ code: string } | null>(null)

  const service = services.find((s) => s.id === serviceId) ?? null
  const eligible = staff.filter((p) => !service || p.areas.includes(service.area))
  const chosenStaff = staff.find((s) => s.id === staffId) ?? null

  const dayOff = (d: Date) => d.getDay() === CLOSED_WEEKDAY || (chosenStaff ? chosenStaff.off.includes(d.getDay()) : false)

  /** Slots that fit before closing; "any" picks the first stylist free at that time. */
  const slots = useMemo(() => {
    if (!service || !date) return []
    const key = dateKey(date)
    const now = new Date()
    const list: { start: number; free: boolean; who?: string }[] = []
    for (let t = OPEN; t + service.minutes <= CLOSE; t += 30) {
      const past = dateKey(now) === key && t <= now.getHours() * 60 + now.getMinutes()
      const pool = chosenStaff ? [chosenStaff] : eligible.filter((p) => !p.off.includes(date.getDay()))
      const who = pool.find((p) => !isTaken(key, p.id, t))
      list.push({ start: t, free: !past && !!who, who: who?.name })
    }
    return list
  }, [service, date, chosenStaff, eligible])

  const step = !service ? 0 : !date || slot === null ? 2 : 3
  const pickedSlot = slots.find((s) => s.start === slot)

  const confirm = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Please enter your name.'
    if (!/^(\+?63|0)9\d{2}\s?\d{3}\s?\d{4}$/.test(form.phone.replace(/-/g, ' ').trim())) e.phone = 'Use a PH mobile number, e.g. 0917 123 4567.'
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Please enter a valid email.'
    setErrors(e)
    if (Object.keys(e).length) return
    setBooking({ code: makeCode('SK') })
    document.getElementById('book')?.scrollIntoView({ behavior: 'smooth' })
  }
  const reset = () => {
    setBooking(null)
    setServiceId(null)
    setStaffId('any')
    setDate(null)
    setSlot(null)
    setForm({ name: '', phone: '', email: '', notes: '' })
  }
  const field = (k: keyof typeof form) => ({
    value: form[k],
    onChange: (ev: ChangeEvent<HTMLInputElement>) => setForm((s) => ({ ...s, [k]: ev.target.value })),
    error: errors[k],
  })

  const card = (active: boolean) => ({
    borderColor: active ? 'var(--d-primary)' : 'var(--d-line)',
    background: active ? 'color-mix(in srgb, var(--d-primary) 8%, var(--d-surface))' : 'var(--d-surface)',
    borderRadius: '18px',
  })

  return (
    <DemoShell
      slug="booking"
      getList={[
        'Online booking that only offers times you’re actually free',
        'Services, staff and opening hours you can change yourself',
        'Booking codes and confirmations by SMS or email',
        'A simple staff view of today’s appointments',
      ]}
    >
      <div id="top" />
      <DemoNav
        brand="Suklay"
        mark={<LuSparkles aria-hidden="true" style={{ color: 'var(--d-primary)' }} />}
        links={[
          { href: '#services', label: 'Services' },
          { href: '#book', label: 'Book' },
          { href: '#visit', label: 'Visit' },
        ]}
        right={
          <Button asChild variant="demoPrimary">
            <a href="#book">Book now</a>
          </Button>
        }
      />

      <section className="relative isolate overflow-hidden" aria-labelledby="hero-h">
        <img src={hero} alt="A bright salon with arched mirrors and styling chairs" fetchPriority="high" className="absolute inset-0 -z-10 size-full object-cover" />
        <div aria-hidden="true" className="absolute inset-0 -z-10" style={{ background: 'rgba(44,30,40,.32)' }} />
        <div className="wrap flex min-h-[540px] items-center justify-center py-14 md:min-h-[640px] md:py-20">
          <div className="w-full max-w-[580px] border px-6 py-10 text-center md:px-12 md:py-12" style={{ background: 'var(--d-surface)', borderColor: 'var(--d-line)', borderRadius: '24px' }}>
            <LuSparkles aria-hidden="true" size={26} className="mx-auto" style={{ color: 'var(--d-accent)' }} />
            <p className="mt-3 text-[13px] font-semibold tracking-[0.18em] uppercase" style={{ color: 'var(--d-primary)' }}>Salon &amp; spa · Iloilo City</p>
            <h1 id="hero-h" className="mt-3 text-[clamp(34px,5vw,54px)] leading-[1.05] font-bold">Slow down. We’ll take it from here.</h1>
            <p className="mx-auto mt-4 max-w-[40ch] text-[17px]" style={{ color: 'var(--d-muted)' }}>Cuts, colour, hilot and nails by a small team who remember how you like it.</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button asChild variant="demoPrimary" size="lg">
                <a href="#book">Book an appointment</a>
              </Button>
              <Button asChild variant="demoSecondary" size="lg">
                <a href="#services">See services</a>
              </Button>
            </div>
            <p className="mt-6 flex items-center justify-center gap-2 border-t pt-5 text-[14px]" style={{ color: 'var(--d-muted)', borderColor: 'var(--d-line)' }}>
              <LuClock aria-hidden="true" /> Tue–Sun, 10 AM – 7 PM · Closed Mondays
            </p>
          </div>
        </div>
      </section>

      {/* Booking flow */}
      <DemoSection id="book">
        <DemoHeading eyebrow="Book in four steps" title={booking ? 'You’re booked!' : 'Book your appointment'} id="book-h" />

        {booking && service && date && pickedSlot ? (
          <div className="mt-8 max-w-[560px] border p-6 md:p-8" style={card(true)}>
            <LuCalendarCheck aria-hidden="true" size={36} style={{ color: 'var(--d-primary)' }} />
            <p className="mt-3 text-[22px] font-semibold">See you soon, {form.name.split(' ')[0]}.</p>
            <p className="mt-1" style={{ color: 'var(--d-muted)' }}>We’ve sent the details to {form.email || form.phone}. Show this code at the front desk.</p>
            <div className="mt-5 border-t pt-5" style={{ borderColor: 'var(--d-line)' }}>
              <p className="text-[13px] tracking-[0.14em] uppercase" style={{ color: 'var(--d-muted)' }}>Booking code</p>
              <p className="text-[30px] font-semibold tracking-wide whitespace-nowrap tabular-nums">{booking.code}</p>
            </div>
            <Summary service={service} who={chosenStaff?.name ?? pickedSlot.who ?? 'Any stylist'} date={date} start={pickedSlot.start} />
            <p className="mt-4 text-[13px]" style={{ color: 'var(--d-muted)' }}>Demo only — no booking was made.</p>
            <Button variant="demoSecondary" mt="5" onClick={reset}>
              Book another
            </Button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div>
              <ol className="mb-6 flex flex-wrap gap-x-5 gap-y-2 text-[14px]" aria-label="Progress">
                {STEP_LABELS.map((l, i) => (
                  <li key={l} className="inline-flex items-center gap-2" aria-current={i === step ? 'step' : undefined}>
                    <span className="inline-flex size-7 items-center justify-center rounded-full text-[13px] font-semibold" style={{ background: i <= step ? 'var(--d-primary)' : 'transparent', color: i <= step ? 'var(--d-on-primary)' : 'var(--d-muted)', border: '1px solid var(--d-line)' }}>
                      {i + 1}
                    </span>
                    <span style={{ color: i === step ? 'var(--d-fg)' : 'var(--d-muted)', fontWeight: i === step ? 600 : 400 }}>{l}</span>
                  </li>
                ))}
              </ol>

              {/* 1 Service */}
              <fieldset id="services" className="scroll-mt-24">
                <legend className="text-[20px] font-semibold">1. Choose a service</legend>
                <div role="group" aria-label="Filter services" className="mt-3 flex flex-wrap gap-2">
                  {(['All', 'Hair', 'Spa', 'Nails'] as const).map((a) => (
                    <FilterChip key={a} active={area === a} onClick={() => setArea(a)}>
                      {a}
                    </FilterChip>
                  ))}
                </div>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {services
                    .filter((s) => area === 'All' || s.area === area)
                    .map((s) => (
                      <label key={s.id} className="flex cursor-pointer gap-3 border p-3 focus-within:outline-2" style={{ ...card(serviceId === s.id), outlineColor: 'var(--d-primary)' }}>
                        <input
                          type="radio"
                          name="service"
                          className="sr-only"
                          checked={serviceId === s.id}
                          onChange={() => {
                            setServiceId(s.id)
                            setSlot(null)
                            if (staffId !== 'any' && !staff.find((p) => p.id === staffId)?.areas.includes(s.area)) setStaffId('any')
                          }}
                        />
                        {s.image ? (
                          <img src={s.image} alt="" loading="lazy" className="size-20 shrink-0 rounded-[12px] object-cover" />
                        ) : (
                          <span className="flex size-20 shrink-0 items-center justify-center rounded-[12px]" style={{ background: 'color-mix(in srgb, var(--d-accent) 30%, var(--d-surface))' }}>
                            <LuScissors aria-hidden="true" size={24} />
                          </span>
                        )}
                        <span className="min-w-0">
                          <span className="block font-semibold">{s.name}</span>
                          <span className="block text-[14px]" style={{ color: 'var(--d-muted)' }}>{s.text}</span>
                          <span className="mt-1 flex gap-3 text-[14px] font-semibold tabular-nums">
                            <span className="inline-flex items-center gap-1"><LuClock aria-hidden="true" size={14} /> {s.minutes} min</span>
                            <span>{peso(s.price)}</span>
                          </span>
                        </span>
                      </label>
                    ))}
                </div>
              </fieldset>

              {/* 2 Staff */}
              <fieldset className="mt-10" disabled={!service}>
                <legend className="text-[20px] font-semibold" style={{ opacity: service ? 1 : 0.5 }}>2. Choose who</legend>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {[{ id: 'any', name: 'Any stylist', role: 'First available' }, ...eligible].map((p) => (
                    <label key={p.id} className="flex min-h-14 cursor-pointer items-center gap-3 border px-3 py-2 focus-within:outline-2" style={{ ...card(staffId === p.id), opacity: service ? 1 : 0.5, outlineColor: 'var(--d-primary)' }}>
                      <input type="radio" name="staff" className="sr-only" checked={staffId === p.id} onChange={() => { setStaffId(p.id); setSlot(null); if (date && 'off' in p && p.off.includes(date.getDay())) setDate(null) }} />
                      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full" style={{ background: 'color-mix(in srgb, var(--d-accent) 35%, var(--d-surface))' }}>
                        <LuUser aria-hidden="true" size={16} />
                      </span>
                      <span>
                        <span className="block font-semibold">{p.name}</span>
                        <span className="block text-[13px]" style={{ color: 'var(--d-muted)' }}>{p.role}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {/* 3 Date + time */}
              <fieldset className="mt-10" disabled={!service}>
                <legend className="text-[20px] font-semibold" style={{ opacity: service ? 1 : 0.5 }}>3. Pick a date and time</legend>
                <p className="mt-1 text-[14px]" style={{ color: 'var(--d-muted)' }}>Open Tuesday to Sunday, 10 AM – 7 PM. Use arrow keys to move around the calendar.</p>
                <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]" style={{ opacity: service ? 1 : 0.5 }}>
                  <Calendar value={date} onChange={(d) => { setDate(d); setSlot(null) }} isDisabled={dayOff} />
                  <div>
                    <p className="font-semibold">{date ? date.toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric' }) : 'Choose a date first'}</p>
                    {date && service && (
                      <div role="radiogroup" aria-label="Available times" className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-3">
                        {slots.map((s) => (
                          <button
                            key={s.start}
                            type="button"
                            role="radio"
                            aria-checked={slot === s.start}
                            disabled={!s.free}
                            onClick={() => setSlot(s.start)}
                            className="min-h-11 border px-2 text-[14px] font-semibold whitespace-nowrap tabular-nums transition-colors disabled:cursor-not-allowed"
                            style={{
                              borderRadius: '999px',
                              borderColor: slot === s.start ? 'var(--d-primary)' : 'var(--d-line)',
                              background: slot === s.start ? 'var(--d-primary)' : 'var(--d-surface)',
                              color: slot === s.start ? 'var(--d-on-primary)' : 'var(--d-fg)',
                              opacity: s.free ? 1 : 0.35,
                              textDecoration: s.free ? 'none' : 'line-through',
                            }}
                          >
                            {toLabel(s.start)}
                          </button>
                        ))}
                      </div>
                    )}
                    {date && service && slots.every((s) => !s.free) && <p className="mt-3">Fully booked — try another day.</p>}
                  </div>
                </div>
              </fieldset>

              {/* 4 Details */}
              <fieldset className="mt-10" disabled={slot === null}>
                <legend className="text-[20px] font-semibold" style={{ opacity: slot !== null ? 1 : 0.5 }}>4. Your details</legend>
                <form className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2" style={{ opacity: slot !== null ? 1 : 0.5 }} onSubmit={(e) => { e.preventDefault(); confirm() }} noValidate>
                  <TextField label="Full name" required placeholder="Juan dela Cruz" autoComplete="name" {...field('name')} />
                  <TextField label="Mobile number" required type="tel" placeholder="0917 123 4567" autoComplete="tel" {...field('phone')} />
                  <TextField label="Email (optional)" type="email" placeholder="juan@example.com" autoComplete="email" {...field('email')} />
                  <TextField label="Notes for your stylist" placeholder="e.g. shoulder length, no layers" {...field('notes')} />
                  <div className="sm:col-span-2">
                    <Button type="submit" variant="demoPrimary" size="lg" disabled={slot === null}>
                      Confirm booking
                    </Button>
                  </div>
                </form>
              </fieldset>
            </div>

            {/* Summary */}
            <aside aria-label="Booking summary" className="lg:sticky lg:top-[calc(var(--demo-nav-h,64px)+24px)] lg:self-start lg:transition-[top] lg:duration-300">
              <div className="border p-5" style={card(false)}>
                <h3 className="text-[18px] font-semibold">Your booking</h3>
                {service ? (
                  <Summary service={service} who={chosenStaff?.name ?? pickedSlot?.who ?? 'Any stylist'} date={date} start={slot} />
                ) : (
                  <p className="mt-2 text-[15px]" style={{ color: 'var(--d-muted)' }}>Pick a service to start.</p>
                )}
                <p className="mt-4 text-[13px]" style={{ color: 'var(--d-muted)' }}>Free cancellation up to 24 hours before. Pay at the salon.</p>
              </div>
            </aside>
          </div>
        )}
      </DemoSection>

      <DemoSection id="visit" tone="surface">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {[
            ['Find us', '2F Casa Plaza, Diversion Road, Mandurriao, Iloilo City (fictional)'],
            ['Hours', 'Tue–Sun 10:00 AM – 7:00 PM · Closed Mondays'],
            ['Call or text', '0917 123 4567'],
          ].map(([t, d]) => (
            <div key={t}>
              <h3 className="text-[18px] font-semibold">{t}</h3>
              <p className="mt-1" style={{ color: 'var(--d-muted)' }}>{d}</p>
            </div>
          ))}
        </div>
      </DemoSection>
    </DemoShell>
  )
}

function Summary({ service, who, date, start }: { service: (typeof services)[number]; who: string; date: Date | null; start: number | null }) {
  return (
    <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-[15px]">
      <dt style={{ color: 'var(--d-muted)' }}>Service</dt>
      <dd className="font-semibold">{service.name}</dd>
      <dt style={{ color: 'var(--d-muted)' }}>With</dt>
      <dd>{who}</dd>
      <dt style={{ color: 'var(--d-muted)' }}>When</dt>
      <dd className="tabular-nums">
        {date ? date.toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric' }) : '—'}
        {start !== null ? `, ${toLabel(start)} – ${toLabel(start + service.minutes)}` : ''}
      </dd>
      <dt style={{ color: 'var(--d-muted)' }}>Price</dt>
      <dd className="font-semibold tabular-nums">{peso(service.price)}</dd>
    </dl>
  )
}
