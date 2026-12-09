import { PageHeader } from '../components/PageHeader'
import { ProjectCard } from '../components/ProjectCard'
import { RevealGroup, RevealItem } from '../components/motion'
import { Seo } from '../components/Seo'
import { ArrowLink, Badge, Label, SectionTitle } from '../components/ui'
import { profile } from '../content/profile'
import { caseStudies, collegeProjects } from '../content/projects'

export default function Work() {
  return (
    <>
      <Seo title="Work" description="Client case studies and school projects by Vincent Louise Collamat." path="/work" />
      <PageHeader
        label="Selected work"
        title="Work"
        intro="Real projects for real clients, written up as case studies — followed by the projects I built in college and during my internship."
      />

      {/* Client work — built for many, one today */}
      <section aria-labelledby="client-work" className="wrap section-y">
        <SectionTitle id="client-work" right={<ArrowLink to={profile.github} external>More on GitHub</ArrowLink>}>
          Client projects
        </SectionTitle>
        <RevealGroup className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {caseStudies.map((c, i) => (
            <RevealItem key={c.slug} className={i === 0 ? 'md:col-span-2' : ''}>
              <ProjectCard to={c.path} n={i + 1} name={c.name} type={c.type} badge={c.badge} featured image={c.thumb} alt={`${c.name} screenshot`} />
            </RevealItem>
          ))}
          <RevealItem>
            <div className="flex h-full flex-col justify-between gap-6 rounded-md border border-dashed border-line p-6">
              <div>
                <Label className="text-muted">Next case study</Label>
                <p className="display mt-3 text-[34px] leading-none text-ink">Could be yours</p>
                <p className="mt-3 text-[15px] text-muted">I take on a small number of client projects at a time, so each one gets full attention.</p>
              </div>
              <ArrowLink to="/contact">Talk about your project</ArrowLink>
            </div>
          </RevealItem>
        </RevealGroup>
      </section>

      {/* College & internship — kept separate from client work */}
      <section aria-labelledby="college" className="wrap section-y">
        <SectionTitle id="college">College &amp; internship projects</SectionTitle>
        <p className="mt-3 max-w-[62ch] text-muted">Built while studying BS Information Technology at St. Anthony’s College and during my internship at TechnoPH.</p>
        <RevealGroup as="ul" className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {collegeProjects.map((p, i) => (
            <RevealItem as="li" key={p.name}>
              <article className="flex h-full flex-col rounded-md border border-line bg-ivory p-3 transition hover:-translate-y-0.5 hover:border-orange-500">
                <div className="relative aspect-[16/10] overflow-hidden rounded-sm border border-line bg-blue-50">
                  {p.image ? (
                    <img src={p.image} alt={`${p.name} screenshot`} loading="lazy" decoding="async" className="size-full object-cover object-top" />
                  ) : (
                    <div className="flex size-full items-center justify-center p-6 text-center">
                      <span className="display text-[40px] leading-none text-blue-500/70">{p.name.split(' ')[0]}</span>
                    </div>
                  )}
                  {p.status && (
                    <span className="absolute top-3 left-3">
                      <Badge tone="outline">{p.status}</Badge>
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col px-1 pt-4 pb-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="display text-[30px] leading-none text-blue-500" aria-hidden="true">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="nowrap-code text-[13px] font-semibold text-muted">{p.period}</span>
                  </div>
                  <h3 className="mt-2 text-[17px] font-bold text-ink">{p.name}</h3>
                  <p className="label-caps mt-1 text-[11px] text-muted">
                    {p.type} · {p.role}
                  </p>
                  <p className="mt-3 text-[15px] text-muted">{p.text}</p>
                  <ul className="mt-auto flex flex-wrap gap-2 pt-4">
                    {p.stack.map((s) => (
                      <li key={s} className="rounded-full border border-line px-2.5 py-0.5 text-[12px] font-semibold text-[var(--chakra-colors-stone-700)]">
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>
    </>
  )
}
