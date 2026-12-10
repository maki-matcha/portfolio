import { LuCheck } from 'react-icons/lu'
import { PageHeader } from '../components/PageHeader'
import { RevealGroup, RevealItem } from '../components/motion'
import { Seo } from '../components/Seo'
import { ArrowLink, ButtonLink, CircleIcon, Label, NumberLabel, SectionTitle, Sparkle } from '../components/ui'
import { serviceProcess, services } from '../content/services'

export default function Services() {
  return (
    <>
      <Seo title="Services" description="Business websites, booking systems, online stores, redesigns and maintenance by Vincent Louise Collamat." path="/services" />
      <PageHeader
        label="How I can help"
        title="Services"
        intro="Websites and web apps for small and growing businesses in the Philippines and abroad. Every project is mobile-first, fast and easy for you to update."
      />

      <section aria-label="Services" className="wrap section-y">
        <RevealGroup as="ul" className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {services.map((s, i) => (
            <RevealItem as="li" key={s.title}>
              <article data-maki-platform className="flex h-full flex-col rounded-md border border-line bg-ivory p-6 transition hover:-translate-y-0.5 hover:border-orange-500 md:p-7">
                <div className="flex items-start justify-between gap-4">
                  <CircleIcon icon={s.icon} size={52} />
                  <NumberLabel n={i + 1} className="text-[44px] leading-none" />
                </div>
                <h2 className="display mt-5 text-[32px] text-ink">{s.title}</h2>
                <p className="mt-2 text-ink">{s.what}</p>
                <Label className="mt-5 text-orange-700">Who it’s for</Label>
                <p className="mt-1 text-[15px] text-muted">{s.forWho}</p>
                <Label className="mt-5 text-orange-700">What’s included</Label>
                <ul className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {s.includes.map((x) => (
                    <li key={x} className="flex items-start gap-2 text-[15px] font-semibold text-[var(--chakra-colors-stone-700)]">
                      <LuCheck aria-hidden="true" className="mt-1 shrink-0 text-blue-600" /> {x}
                    </li>
                  ))}
                </ul>
                {s.demo && (
                  <div className="mt-auto pt-6">
                    <ArrowLink to={s.demo.to}>{s.demo.label}</ArrowLink>
                  </div>
                )}
              </article>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      <section aria-labelledby="how" className="wrap section-y">
        <SectionTitle id="how" sparkle>
          How we’ll work
        </SectionTitle>
        <RevealGroup as="ol" className="mt-8 grid grid-cols-1 border-t border-ink sm:grid-cols-2 lg:grid-cols-4">
          {serviceProcess.map((p, i) => (
            <RevealItem as="li" key={p.step} className="border-b border-line py-6 sm:pr-6 lg:border-r lg:border-b-0 lg:px-6 lg:first:pl-0 lg:last:border-r-0">
              <NumberLabel n={i + 1} className="text-[56px] leading-none" />
              <h3 className="display mt-2 text-[28px] text-ink">{p.step}</h3>
              <p className="mt-1 text-[15px] text-muted">{p.text}</p>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      <section aria-label="Get in touch" className="wrap section-y">
        <div className="flex flex-col items-start justify-between gap-6 rounded-md bg-blue-500 p-7 text-ivory md:flex-row md:items-center md:p-10">
          <div>
            <p className="display flex items-center gap-3 text-[36px] leading-none md:text-[48px]">
              Not sure what you need? <Sparkle size={22} />
            </p>
            <p className="mt-3 max-w-[52ch] text-ivory">Tell me about your business and I’ll suggest the simplest thing that works. Pricing depends on scope — I’ll quote after we talk.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink to="/contact" variant="onBlue" arrow>
              Get in touch
            </ButtonLink>
            <ButtonLink to="/demos" variant="onBlueOutline">
              Browse demos
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  )
}
