import { Navigate, useParams } from 'react-router-dom'
import { LuExternalLink } from 'react-icons/lu'
import { PageHeader } from '../components/PageHeader'
import { PrevNextBar } from '../components/PrevNextBar'
import { Reveal, RevealGroup, RevealItem } from '../components/motion'
import { Seo } from '../components/Seo'
import { Badge, ButtonLink, Label, NumberLabel, SectionTitle, Sparkle } from '../components/ui'
import { caseStudies } from '../content/projects'

export default function CaseStudyPage() {
  const { slug } = useParams()
  const c = caseStudies.find((x) => x.slug === slug)
  if (!c) return <Navigate to="/work" replace />

  return (
    <>
      <Seo title={`${c.name} case study`} description={c.summary} image={c.cover} path={c.path} />
      <PageHeader label={`Case study · ${c.type}`} title={c.name} intro={c.summary}>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Badge>{c.badge}</Badge>
          {c.liveUrl && (
            <ButtonLink to={c.liveUrl} external>
              Visit live site <LuExternalLink aria-hidden="true" />
            </ButtonLink>
          )}
          <ButtonLink to="/contact" variant="secondary" arrow>
            Want something similar?
          </ButtonLink>
        </div>
      </PageHeader>

      <Reveal className="wrap section-y">
        <img src={c.cover} alt={`${c.name} on a laptop and a phone`} className="h-auto w-full rounded-md border border-line" width={1600} height={1600} />
      </Reveal>

      <section aria-labelledby="overview" className="wrap section-y">
        <SectionTitle id="overview">Overview</SectionTitle>
        <dl className="mt-6 grid grid-cols-1 divide-y divide-line border-y border-line md:grid-cols-4 md:divide-x md:divide-y-0">
          {[
            ['Client', c.overview.client],
            ['My role', c.overview.role],
            ['Timeline', c.overview.timeline],
          ].map(([k, v]) => (
            <div key={k} className="py-4 md:px-5 md:first:pl-0">
              <dt className="label-caps text-[11px] text-orange-700">{k}</dt>
              <dd className="mt-1 text-[15px] text-ink">{v}</dd>
            </div>
          ))}
          <div className="py-4 md:px-5">
            <dt className="label-caps text-[11px] text-orange-700">Stack</dt>
            <dd className="mt-2 flex flex-wrap gap-1.5">
              {c.overview.stack.map((s) => (
                <span key={s} className="rounded-full border border-line px-2.5 py-0.5 text-[12px] font-semibold text-[var(--chakra-colors-stone-700)]">
                  {s}
                </span>
              ))}
            </dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="problem" className="wrap section-y">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          <Reveal>
            <SectionTitle id="problem">The problem</SectionTitle>
            <ul className="mt-6 space-y-4">
              {c.problem.map((p, i) => (
                <li key={p} className="grid grid-cols-[48px_minmax(0,1fr)] gap-3">
                  <NumberLabel n={i + 1} className="text-[30px] leading-none" />
                  <p className="text-ink">{p}</p>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="h-full rounded-md bg-blue-500 p-7 text-ivory md:p-9">
              <Label className="inline-flex items-center gap-2 text-ivory">
                The solution <Sparkle size={14} />
              </Label>
              <p className="mt-4 text-[19px] leading-relaxed">{c.solution}</p>
            </div>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="features" className="wrap section-y">
        <SectionTitle id="features" sparkle>
          Key features
        </SectionTitle>
        <RevealGroup as="ul" className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {c.features.map((f, i) => (
            <RevealItem as="li" key={f.title}>
              <div className="h-full rounded-md border border-line p-5 transition hover:-translate-y-0.5 hover:border-orange-500">
                <NumberLabel n={i + 1} className="text-[28px] leading-none" />
                <h3 className="mt-3 text-[16px] font-bold text-ink">{f.title}</h3>
                <p className="mt-1 text-[15px] text-muted">{f.text}</p>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      <section aria-labelledby="process" className="wrap section-y">
        <SectionTitle id="process">Process</SectionTitle>
        <RevealGroup as="ol" className="mt-8 grid grid-cols-1 border-t border-ink md:grid-cols-4">
          {c.process.map((p, i) => (
            <RevealItem as="li" key={p.step} className="border-b border-line py-5 md:border-r md:border-b-0 md:px-5 md:first:pl-0 md:last:border-r-0">
              <NumberLabel n={i + 1} className="text-[40px] leading-none" />
              <h3 className="label-caps mt-2 text-[12px] font-bold text-orange-700">{p.step}</h3>
              <p className="mt-1 text-[15px] text-muted">{p.text}</p>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      <section aria-labelledby="screens" className="wrap section-y">
        <SectionTitle id="screens">Screenshots</SectionTitle>
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {c.screenshots
              .filter((s) => !s.tall)
              .map((s, i) => (
                <Reveal key={s.src} delay={i * 0.06} as="article" className={i === 0 ? 'sm:col-span-2' : ''}>
                  <figure>
                    <img src={s.src} alt={s.alt} loading="lazy" decoding="async" className="h-auto w-full rounded-md border border-line" />
                    <figcaption className="mt-2 text-[14px] text-muted">{s.caption}</figcaption>
                  </figure>
                </Reveal>
              ))}
          </div>
          {c.screenshots
            .filter((s) => s.tall)
            .map((s) => (
              <Reveal key={s.src} as="article">
                <figure className="md:sticky md:top-24">
                  <img src={s.src} alt={s.alt} loading="lazy" decoding="async" className="mx-auto h-auto w-full max-w-[340px] rounded-[28px] border-[6px] border-ink" />
                  <figcaption className="mt-2 text-center text-[14px] text-muted">{s.caption}</figcaption>
                </figure>
              </Reveal>
            ))}
        </div>
      </section>

      <section aria-labelledby="outcome" className="wrap section-y">
        <SectionTitle id="outcome">Outcome</SectionTitle>
        <ul className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {c.outcome.map((o) => (
            <li key={o} className="flex gap-3 border-t border-ink pt-4 text-ink">
              <Sparkle size={16} className="mt-1" />
              <span>{o}</span>
            </li>
          ))}
        </ul>
        {c.liveUrl && (
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink to={c.liveUrl} external>
              Visit {c.liveUrl.replace('https://', '')} <LuExternalLink aria-hidden="true" />
            </ButtonLink>
            <ButtonLink to="/contact" variant="secondary" arrow>
              Start a project like this
            </ButtonLink>
          </div>
        )}
      </section>

      <div className="mt-10">
        <PrevNextBar current={c.path} back={{ to: '/work', label: 'Back to all work' }} flushBottom />
      </div>
    </>
  )
}
