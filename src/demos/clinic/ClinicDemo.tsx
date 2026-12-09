import '@fontsource-variable/plus-jakarta-sans'
import { Button } from '@chakra-ui/react'
import { useRef, useState, type ChangeEvent } from 'react'
import { LuCalendarCheck, LuChevronDown, LuClock, LuFileCheck, LuFileSearch, LuHeartPulse, LuHourglass, LuMapPin, LuPaperclip, LuPhone, LuShieldCheck, LuStethoscope, LuX } from 'react-icons/lu'
import hero from '../../assets/demos/clinic/hero.webp'
import reading from '../../assets/demos/clinic/reading.webp'
import resultsPhoto from '../../assets/demos/clinic/results.webp'
import reception from '../../assets/demos/clinic/reception.webp'
import { DemoShell, makeCode, peso } from '../DemoShell'
import { ChoiceGroup, DemoDialog, DemoHeading, DemoNav, DemoSection, SelectField, TextField } from '../kit'
import { palettes } from '../palettes'
import { demoResults, exams, faqs, hours, team, type Exam } from './data'

const toKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export default function ClinicDemo() {
  const pal = palettes.clinic
  const [prepFor, setPrepFor] = useState<Exam | null>(null)

  // appointment request
  const [form, setForm] = useState({ exam: '', date: '', time: 'morning', name: '', birth: '', phone: '', email: '', pay: 'cash', notes: '' })
  const [file, setFile] = useState<File | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [request, setRequest] = useState<{ code: string; exam: Exam } | null>(null)

  // results lookup
  const [code, setCode] = useState('')
  const [birth, setBirth] = useState('')
  const [lookup, setLookup] = useState<null | 'none' | keyof typeof demoResults>(null)

  const exam = exams.find((e) => e.id === form.exam) ?? null
  const today = toKey(new Date())
  const set = (k: keyof typeof form) => (e: ChangeEvent<HTMLInputElement>) => setForm((s) => ({ ...s, [k]: e.target.value }))

  const book = (id: string) => {
    setForm((s) => ({ ...s, exam: id }))
    setPrepFor(null)
    document.getElementById('book')?.scrollIntoView({ behavior: 'smooth' })
  }

  const submit = () => {
    const e: Record<string, string> = {}
    if (!exam) e.exam = 'Choose an exam.'
    if (!form.date) e.date = 'Choose a preferred date.'
    else if (form.date < today) e.date = 'Choose today or a later date.'
    else if (new Date(form.date + 'T00:00').getDay() === 0) e.date = 'We’re closed on Sundays — please pick another day.'
    if (!form.name.trim()) e.name = 'Please enter the patient’s full name.'
    if (!form.birth) e.birth = 'Please enter the patient’s birth date.'
    if (!/^(\+?63|0)9\d{2}\s?\d{3}\s?\d{4}$/.test(form.phone.replace(/-/g, ' ').trim())) e.phone = 'Use a PH mobile number, e.g. 0917 123 4567.'
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Please enter a valid email.'
    if (exam?.referral === 'required' && !file) e.file = `A doctor’s referral is required for ${exam.short}. Attach a photo or PDF.`
    setErrors(e)
    if (Object.keys(e).length) return
    setRequest({ code: makeCode('CY'), exam: exam! })
    document.getElementById('book')?.scrollIntoView({ behavior: 'smooth' })
  }

  const resetRequest = () => {
    setRequest(null)
    setFile(null)
    setForm({ exam: '', date: '', time: 'morning', name: '', birth: '', phone: '', email: '', pay: 'cash', notes: '' })
  }

  const check = () => {
    const key = code.trim().toUpperCase()
    const hit = demoResults[key]
    setLookup(hit && hit.birth === birth ? key : 'none')
  }
  const found = lookup && lookup !== 'none' ? demoResults[lookup] : null

  const card = { borderColor: 'var(--d-line)', background: 'var(--d-surface)', borderRadius: 'var(--d-radius)' }

  return (
    <DemoShell
      slug="clinic"
      getList={[
        'Clear exam pages with prices and preparation, so patients arrive ready',
        'Appointment requests with referral upload, sent straight to your front desk',
        'A private results check by code and birth date — fewer “is it ready?” calls',
        'HMO, hours and directions, easy to find on any phone',
      ]}
    >
      <div id="top" />
      <DemoNav
        brand="Clinic ni Yela"
        mark={<LuHeartPulse aria-hidden="true" style={{ color: 'var(--d-primary)' }} />}
        links={[
          { href: '#exams', label: 'Exams' },
          { href: '#book', label: 'Book' },
          { href: '#results', label: 'Results' },
          { href: '#visit', label: 'Visit' },
        ]}
        right={
          <Button asChild variant="demoPrimary">
            <a href="#book">Book an exam</a>
          </Button>
        }
      />

      <section aria-labelledby="hero-h" style={{ background: 'linear-gradient(180deg, color-mix(in srgb, var(--d-primary) 8%, var(--d-bg)) 0%, var(--d-bg) 100%)' }}>
        <div className="wrap grid grid-cols-1 gap-10 pt-12 md:pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-14">
          <div>
            <p className="text-[13px] font-semibold tracking-[0.18em] uppercase" style={{ color: 'var(--d-primary)' }}>Diagnostic imaging · Roxas City</p>
            <h1 id="hero-h" className="mt-3 text-[clamp(38px,5.5vw,64px)] leading-[1.04] font-bold">Clear images. Careful readings.</h1>
            <p className="mt-4 max-w-[46ch] text-[17px]" style={{ color: 'var(--d-muted)' }}>X-ray, ultrasound, CT, MRI and mammography, read by board-certified radiologists. Most results ready the same day.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild variant="demoPrimary" size="lg">
                <a href="#book">Request an appointment</a>
              </Button>
              <Button asChild variant="demoSecondary" size="lg">
                <a href="#results">Check my results</a>
              </Button>
            </div>
            <ul className="mt-7 grid grid-cols-1 gap-2 text-[15px] sm:grid-cols-2">
              {[
                [LuStethoscope, 'Board-certified radiologists'],
                [LuShieldCheck, 'Most HMOs accepted'],
              ].map(([Icon, t]) => {
                const I = Icon as typeof LuClock
                return (
                  <li key={t as string} className="flex items-center gap-2">
                    <I aria-hidden="true" style={{ color: 'var(--d-primary)' }} /> {t as string}
                  </li>
                )
              })}
            </ul>
          </div>
          <div className="relative pb-6 lg:pb-0">
            <img src={hero} alt="Imaging scanner in a bright, clean room" fetchPriority="high" className="aspect-[4/3] w-full object-cover" style={{ borderRadius: 'calc(var(--d-radius) * 2)' }} />
            <div className="absolute bottom-0 left-4 flex items-center gap-3 border p-4 lg:-bottom-6 lg:-left-8" style={{ background: 'var(--d-surface)', borderColor: 'var(--d-line)', borderRadius: 'var(--d-radius)' }}>
              <span className="inline-flex size-11 items-center justify-center rounded-full" style={{ background: 'color-mix(in srgb, var(--d-primary) 12%, var(--d-surface))', color: 'var(--d-primary)' }}>
                <LuClock aria-hidden="true" size={20} />
              </span>
              <span>
                <span className="block font-bold">Walk-in X-rays</span>
                <span className="block text-[14px]" style={{ color: 'var(--d-muted)' }}>Mon–Sat from 7:00 AM</span>
              </span>
            </div>
          </div>
        </div>
        <ul className="wrap grid grid-cols-1 gap-4 py-12 sm:grid-cols-3 md:py-16">
          {[
            ['#exams', LuStethoscope, 'Find your exam', 'Prices, timing and how to prepare'],
            ['#book', LuCalendarCheck, 'Book a slot', 'Send a request with your referral'],
            ['#results', LuFileSearch, 'Get your results', 'Check online with your code'],
          ].map(([href, Icon, t, d]) => {
            const I = Icon as typeof LuClock
            return (
              <li key={t as string}>
                <a href={href as string} className="flex h-full items-start gap-4 border p-5 transition hover:-translate-y-0.5" style={{ background: 'var(--d-surface)', borderColor: 'var(--d-line)', borderRadius: 'var(--d-radius)' }}>
                  <I aria-hidden="true" size={24} className="mt-0.5 shrink-0" style={{ color: 'var(--d-primary)' }} />
                  <span>
                    <span className="block text-[17px] font-bold">{t as string}</span>
                    <span className="block text-[14px]" style={{ color: 'var(--d-muted)' }}>{d as string}</span>
                  </span>
                </a>
              </li>
            )
          })}
        </ul>
      </section>

      {/* Exams */}
      <DemoSection id="exams">
        <DemoHeading eyebrow="Our exams" title="What we can image" text="Prices are starting rates for cash patients. Your exact price depends on the body part and whether contrast is needed." />
        <ul className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {exams.map((e) => (
            <li key={e.id} className="flex flex-col overflow-hidden border transition hover:-translate-y-0.5" style={card}>
              <img src={e.image} alt={e.alt} loading="lazy" decoding="async" className="aspect-[16/10] w-full object-cover" />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-[20px] font-bold">{e.name}</h3>
                  <p className="text-right text-[14px] whitespace-nowrap" style={{ color: 'var(--d-muted)' }}>
                    from <span className="text-[17px] font-bold tabular-nums" style={{ color: 'var(--d-fg)' }}>{peso(e.priceFrom)}</span>
                  </p>
                </div>
                <p className="mt-1 text-[15px]" style={{ color: 'var(--d-muted)' }}>{e.text}</p>
                <dl className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-[14px]">
                  <dt style={{ color: 'var(--d-muted)' }}>Takes</dt>
                  <dd className="font-semibold tabular-nums">{e.minutes}</dd>
                  <dt style={{ color: 'var(--d-muted)' }}>Results</dt>
                  <dd className="font-semibold">{e.resultsIn}</dd>
                  <dt style={{ color: 'var(--d-muted)' }}>Referral</dt>
                  <dd className="font-semibold" style={{ color: e.referral === 'required' ? 'var(--d-primary)' : 'var(--d-fg)' }}>
                    {e.referral === 'required' ? 'Required' : e.referral === 'recommended' ? 'Recommended' : 'Not needed'}
                  </dd>
                </dl>
                <div className="mt-auto flex flex-wrap gap-2 pt-5">
                  <Button variant="demoPrimary" onClick={() => book(e.id)}>
                    Book this
                  </Button>
                  <Button variant="demoSecondary" onClick={() => setPrepFor(e)}>
                    How to prepare
                  </Button>
                </div>
              </div>
            </li>
          ))}
          <li className="flex flex-col justify-center border p-6" style={{ ...card, background: 'color-mix(in srgb, var(--d-primary) 8%, var(--d-surface))' }}>
            <LuPhone aria-hidden="true" size={26} style={{ color: 'var(--d-primary)' }} />
            <h3 className="mt-3 text-[20px] font-bold">Not sure which exam?</h3>
            <p className="mt-1 text-[15px]" style={{ color: 'var(--d-muted)' }}>Send a photo of your doctor’s request and we’ll tell you what to book and how to prepare.</p>
            <p className="mt-4 text-[18px] font-bold tabular-nums whitespace-nowrap">0917 123 4567</p>
            <p className="text-[14px]" style={{ color: 'var(--d-muted)' }}>Call, text or Viber</p>
          </li>
        </ul>
      </DemoSection>

      {/* Appointment request */}
      <DemoSection id="book" tone="surface">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
          <div>
            <DemoHeading eyebrow="Appointments" title={request ? 'Request received' : 'Request an appointment'} text="Send your preferred date and we’ll text you within an hour (clinic hours) to confirm a time slot. X-rays are walk-in friendly." />
            <img src={reception} alt="Clinic reception desk" loading="lazy" className="mt-6 hidden aspect-[4/3] w-full object-cover lg:block" style={{ borderRadius: 'var(--d-radius)' }} />
          </div>

          {request ? (
            <div className="border p-6 md:p-8" style={{ ...card, background: 'var(--d-bg)' }}>
              <LuCalendarCheck aria-hidden="true" size={36} style={{ color: 'var(--d-primary)' }} />
              <p className="mt-3 text-[22px] font-bold">Thank you, {form.name.split(' ')[0]}.</p>
              <p className="mt-1" style={{ color: 'var(--d-muted)' }}>
                We’ll text {form.phone} to confirm your {request.exam.short} on{' '}
                {new Date(form.date + 'T00:00').toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric' })}, {form.time === 'morning' ? 'morning' : 'afternoon'}.
              </p>
              <p className="mt-5 text-[13px] tracking-[0.14em] uppercase" style={{ color: 'var(--d-muted)' }}>Request code</p>
              <p className="text-[30px] font-bold whitespace-nowrap tabular-nums">{request.code}</p>
              <div className="mt-5 border-t pt-5" style={{ borderColor: 'var(--d-line)' }}>
                <h3 className="font-bold">Before you come</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px]">
                  {request.exam.prep.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                  <li>Bring a valid ID{form.pay === 'hmo' ? ', your HMO card and approved LOA' : ''}{request.exam.referral !== 'not needed' ? ' and your doctor’s referral' : ''}.</li>
                </ul>
              </div>
              <p className="mt-4 text-[13px]" style={{ color: 'var(--d-muted)' }}>Demo only — no request was sent and no file was uploaded.</p>
              <Button variant="demoSecondary" mt="5" onClick={resetRequest}>
                Make another request
              </Button>
            </div>
          ) : (
            <form className="grid grid-cols-1 gap-4 sm:grid-cols-2" noValidate onSubmit={(e) => { e.preventDefault(); submit() }}>
              <div className="sm:col-span-2">
                <SelectField
                  id="exam"
                  label="Exam"
                  value={form.exam}
                  onChange={(v) => setForm((s) => ({ ...s, exam: v }))}
                  options={[{ value: '', label: 'Choose an exam…' }, ...exams.map((e) => ({ value: e.id, label: `${e.name} — from ${peso(e.priceFrom)}` }))]}
                />
                {errors.exam && <p className="mt-1 text-[14px] font-semibold" style={{ color: 'var(--d-error)' }}>{errors.exam}</p>}
                {exam && (
                  <p className="mt-2 text-[14px]" style={{ color: 'var(--d-muted)' }}>
                    {exam.minutes} · results {exam.resultsIn.toLowerCase()} ·{' '}
                    <button type="button" className="inline-flex min-h-10 items-center font-semibold underline underline-offset-2" style={{ color: 'var(--d-link)' }} onClick={() => setPrepFor(exam)}>
                      How to prepare
                    </button>
                  </p>
                )}
              </div>
              <TextField label="Preferred date" required type="date" min={today} value={form.date} onChange={set('date')} error={errors.date} helper="Mon–Sat. We’re closed Sundays." />
              <ChoiceGroup
                name="time"
                legend="Preferred time"
                value={form.time}
                onChange={(v) => setForm((s) => ({ ...s, time: v }))}
                options={[
                  { value: 'morning', label: 'Morning', hint: '7 AM – 12 NN' },
                  { value: 'afternoon', label: 'Afternoon', hint: '1 PM – 6 PM' },
                ]}
              />
              <TextField label="Patient’s full name" required placeholder="Juan dela Cruz" autoComplete="name" value={form.name} onChange={set('name')} error={errors.name} />
              <TextField label="Patient’s birth date" required type="date" max={today} autoComplete="bday" value={form.birth} onChange={set('birth')} error={errors.birth} />
              <TextField label="Mobile number" required type="tel" placeholder="0917 123 4567" autoComplete="tel" value={form.phone} onChange={set('phone')} error={errors.phone} />
              <TextField label="Email (optional)" type="email" placeholder="juan@example.com" autoComplete="email" value={form.email} onChange={set('email')} error={errors.email} />
              <div className="sm:col-span-2">
                <ChoiceGroup
                  name="pay"
                  legend="Payment"
                  value={form.pay}
                  onChange={(v) => setForm((s) => ({ ...s, pay: v }))}
                  options={[
                    { value: 'cash', label: 'Cash / card / GCash' },
                    { value: 'hmo', label: 'HMO', hint: 'Bring your approved LOA' },
                  ]}
                />
              </div>

              {/* Referral upload (stays in the browser) */}
              <div className="sm:col-span-2">
                <p className="text-[15px] font-semibold">
                  Doctor’s referral{' '}
                  <span className="font-normal" style={{ color: 'var(--d-muted)' }}>
                    {exam?.referral === 'required' ? '(required for this exam)' : '(optional)'}
                  </span>
                </p>
                <input
                  ref={fileRef}
                  id="referral"
                  type="file"
                  accept="image/*,application/pdf"
                  className="sr-only"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  aria-describedby="referral-help"
                />
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <label htmlFor="referral" className="inline-flex min-h-11 cursor-pointer items-center gap-2 border-[1.5px] px-4 font-semibold focus-within:outline-2" style={{ borderColor: 'var(--d-fg)', borderRadius: 'var(--d-radius)', background: 'var(--d-surface)' }}>
                    <LuPaperclip aria-hidden="true" /> {file ? 'Change file' : 'Attach photo or PDF'}
                  </label>
                  {file && (
                    <span className="inline-flex min-w-0 items-center gap-2 text-[14px]">
                      <span className="max-w-[220px] truncate font-semibold">{file.name}</span>
                      <button type="button" className="inline-flex size-10 items-center justify-center" aria-label="Remove attached referral" onClick={() => { setFile(null); if (fileRef.current) fileRef.current.value = '' }}>
                        <LuX aria-hidden="true" />
                      </button>
                    </span>
                  )}
                </div>
                <p id="referral-help" className="mt-1 text-[13px]" style={{ color: 'var(--d-muted)' }}>A clear phone photo is fine. In this demo the file never leaves your device.</p>
                {errors.file && <p className="mt-1 text-[14px] font-semibold" role="alert" style={{ color: 'var(--d-error)' }}>{errors.file}</p>}
              </div>

              <div className="sm:col-span-2">
                <TextField label="Notes for the clinic (optional)" placeholder="e.g. wheelchair needed, previous CT in 2023" value={form.notes} onChange={set('notes')} />
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" variant="demoPrimary" size="lg">
                  Send request
                </Button>
              </div>
            </form>
          )}
        </div>
      </DemoSection>

      {/* Results lookup */}
      <DemoSection id="results">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-2">
          <div>
            <DemoHeading eyebrow="Results" title="Check your results" text="Enter the result code from your receipt and the patient’s birth date. We only show a result when both match." />
            <form className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2" noValidate onSubmit={(e) => { e.preventDefault(); check() }}>
              <TextField label="Result code" placeholder="CY-7K3Q9" value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" className="uppercase" />
              <TextField label="Birth date" type="date" max={today} value={birth} onChange={(e) => setBirth(e.target.value)} />
              <div className="sm:col-span-2">
                <Button type="submit" variant="demoPrimary" disabled={!code.trim() || !birth}>
                  <LuFileSearch aria-hidden="true" /> Check results
                </Button>
              </div>
            </form>
            <p className="mt-3 text-[13px]" style={{ color: 'var(--d-muted)' }}>
              Try the demo: <span className="font-semibold whitespace-nowrap">CY-7K3Q9</span> with 15 Jan 1990, or <span className="font-semibold whitespace-nowrap">CY-4MW2P</span> with 30 Jun 1985.
            </p>

            <div aria-live="polite" className="mt-6">
              {lookup === 'none' && (
                <div className="border p-5" style={{ ...card, borderColor: 'var(--d-error)' }}>
                  <p className="font-bold">No matching result</p>
                  <p className="mt-1 text-[15px]" style={{ color: 'var(--d-muted)' }}>Check the code and birth date, or call us at 0917 123 4567.</p>
                </div>
              )}
              {found && (
                <div className="border p-5" style={card}>
                  <p className="flex items-center gap-2 text-[13px] font-semibold tracking-[0.12em] uppercase" style={{ color: found.status === 'ready' ? 'var(--d-primary)' : 'var(--d-accent)' }}>
                    {found.status === 'ready' ? <LuFileCheck aria-hidden="true" /> : <LuHourglass aria-hidden="true" />}
                    {found.status === 'ready' ? 'Report ready' : 'Being read'}
                  </p>
                  <p className="mt-2 text-[20px] font-bold">{found.exam}</p>
                  <p className="text-[15px]" style={{ color: 'var(--d-muted)' }}>{found.date}</p>
                  {found.status === 'ready' ? (
                    <>
                      <p className="mt-3 text-[15px]">Signed by {found.reader}</p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <Button variant="demoPrimary" onClick={() => {}} aria-describedby="pdf-note">
                          Download report (PDF)
                        </Button>
                      </div>
                      <p id="pdf-note" className="mt-2 text-[13px]" style={{ color: 'var(--d-muted)' }}>Demo only — there’s no real file. Please discuss results with your doctor.</p>
                    </>
                  ) : (
                    <p className="mt-3 text-[15px]">Your images are with the radiologist. The report should be ready {found.eta}. We’ll text you.</p>
                  )}
                </div>
              )}
            </div>
          </div>
          <img src={resultsPhoto} alt="Doctor reviewing scan images on a tablet" loading="lazy" className="aspect-[4/3] w-full object-cover" style={{ borderRadius: 'var(--d-radius)' }} />
        </div>
      </DemoSection>

      {/* Team */}
      <DemoSection id="team" tone="surface">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <img src={reading} alt="Two radiologists reviewing a brain scan on monitors" loading="lazy" className="aspect-[4/3] w-full object-cover" style={{ borderRadius: 'var(--d-radius)' }} />
          <div>
            <DemoHeading eyebrow="Our radiologists" title="Every image is read by a specialist." text="Started by Dr. Yela Ramos in 2016 so families in Capiz wouldn’t have to travel to Iloilo for a CT or MRI." />
            <ul className="mt-6 space-y-3">
              {team.map((t) => (
                <li key={t.name} className="flex items-center gap-4 border p-3" style={card}>
                  <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full text-[15px] font-bold" style={{ background: 'color-mix(in srgb, var(--d-primary) 14%, var(--d-surface))', color: 'var(--d-primary)' }} aria-hidden="true">
                    {t.initials}
                  </span>
                  <span>
                    <span className="block font-bold">
                      {t.name}, <span className="font-semibold" style={{ color: 'var(--d-muted)' }}>{t.creds}</span>
                    </span>
                    <span className="block text-[14px]" style={{ color: 'var(--d-muted)' }}>{t.role}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </DemoSection>

      {/* FAQ */}
      <DemoSection id="faq">
        <DemoHeading eyebrow="Questions" title="Good to know" />
        <div className="mt-6 max-w-[760px] divide-y border-y" style={{ borderColor: 'var(--d-line)' }}>
          {faqs.map((f) => (
            <details key={f.q} className="group" style={{ borderColor: 'var(--d-line)' }}>
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-[17px] font-semibold [&::-webkit-details-marker]:hidden">
                {f.q}
                <LuChevronDown aria-hidden="true" className="shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="pb-4 text-[15px]" style={{ color: 'var(--d-muted)' }}>{f.a}</p>
            </details>
          ))}
        </div>
      </DemoSection>

      {/* Visit */}
      <DemoSection id="visit" tone="surface">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <h3 className="flex items-center gap-2 text-[18px] font-bold">
              <LuMapPin aria-hidden="true" style={{ color: 'var(--d-primary)' }} /> Find us
            </h3>
            <p className="mt-1" style={{ color: 'var(--d-muted)' }}>2F Arnaldo Blvd. Medical Arts, Roxas City, Capiz (fictional). Parking at the back.</p>
          </div>
          <div>
            <h3 className="flex items-center gap-2 text-[18px] font-bold">
              <LuClock aria-hidden="true" style={{ color: 'var(--d-primary)' }} /> Hours
            </h3>
            <dl className="mt-1 grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 text-[15px] tabular-nums" style={{ color: 'var(--d-muted)' }}>
              {hours.map(([d, h]) => (
                <div key={d} className="contents">
                  <dt>{d}</dt>
                  <dd className="text-right">{h}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h3 className="flex items-center gap-2 text-[18px] font-bold">
              <LuPhone aria-hidden="true" style={{ color: 'var(--d-primary)' }} /> Call, text or Viber
            </h3>
            <p className="mt-1 tabular-nums" style={{ color: 'var(--d-muted)' }}>0917 123 4567</p>
            <p className="mt-2 text-[14px]" style={{ color: 'var(--d-muted)' }}>For emergencies, go to the nearest hospital emergency room.</p>
          </div>
        </div>
      </DemoSection>

      {/* Prep guide */}
      <DemoDialog
        open={!!prepFor}
        onOpenChange={(o) => !o && setPrepFor(null)}
        title={prepFor ? `Preparing for your ${prepFor.short}` : ''}
        palette={pal}
        size="md"
        footer={
          prepFor && (
            <>
              <Button variant="demoTertiary" onClick={() => setPrepFor(null)}>
                Close
              </Button>
              <Button variant="demoPrimary" onClick={() => book(prepFor.id)}>
                Book this exam
              </Button>
            </>
          )
        }
      >
        {prepFor && (
          <>
            <ul className="list-disc space-y-2 pl-5">
              {prepFor.prep.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <p className="mt-4 border-l-4 py-1 pl-3 text-[14px]" style={{ borderColor: 'var(--d-accent)', color: 'var(--d-muted)' }}>
              These are general guidelines. If your doctor gave you different instructions, follow your doctor.
            </p>
          </>
        )}
      </DemoDialog>
    </DemoShell>
  )
}
