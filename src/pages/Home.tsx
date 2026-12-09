import { Hero } from '../components/home/Hero'
import { ProcessSteps } from '../components/home/ProcessSteps'
import { QuotePanel } from '../components/home/QuotePanel'
import { ContactRows } from '../components/ContactRows'
import { DemoThumb } from '../components/DemoThumb'
import { LaptopMockup } from '../components/LaptopMockup'
import { ProjectCard } from '../components/ProjectCard'
import { Reveal, RevealGroup, RevealItem } from '../components/motion'
import { Seo } from '../components/Seo'
import { ArrowLink, ButtonLink, Chip, Label, SectionTitle } from '../components/ui'
import { demos } from '../content/demos'
import { education } from '../content/experience'
import { profile } from '../content/profile'
import { caseStudies } from '../content/projects'
import { homeProcess } from '../content/services'
import { homeSkillChips } from '../content/skills'

export default function Home() {
  const eagles = caseStudies[0]
  const featuredDemos = demos.filter((d) => d.slug === 'shop' || d.slug === 'booking')

  return (
    <>
      <Seo title={profile.fullName} description={`${profile.fullName} — web developer in ${profile.location}. Booking systems, online stores and business websites.`} path="/" />
      <Hero />

      {/* Selected projects */}
      <section aria-labelledby="selected" className="wrap section-y mt-6 md:mt-10">
        <SectionTitle id="selected" right={<ArrowLink to="/work">View all projects</ArrowLink>}>
          Selected projects
        </SectionTitle>
        <RevealGroup className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          <RevealItem>
            <ProjectCard to={eagles.path} n={1} name={eagles.name} type={eagles.type} badge="Client project" featured image={eagles.thumb} alt="Eagle’s Hotel room selection page" />
          </RevealItem>
          {featuredDemos.map((d, i) => (
            <RevealItem key={d.slug}>
              <ProjectCard to={d.path} n={i + 2} name={d.brand} type={d.cardType} badge="Demo" media={<DemoThumb demo={d} />} />
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      {/* Three-column band */}
      <section aria-label="Education, process and approach" className="wrap section-y">
        <div className="grid grid-cols-1 border-y border-ink lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.9fr)]">
          <Reveal className="py-8 lg:border-r lg:border-line lg:pr-8">
            <SectionTitle as="h2" sparkle>
              Education &amp; skills
            </SectionTitle>
            <Label className="mt-6 text-orange-700">Education</Label>
            <ul className="mt-3 space-y-3">
              {education.map((e) => (
                <li key={e.degree} className="flex items-start justify-between gap-4">
                  <span>
                    <span className="block font-semibold text-ink">{e.degree}</span>
                    <span className="block text-[15px] text-muted">{e.school}</span>
                  </span>
                  <span className="nowrap-code shrink-0 text-[15px] font-semibold text-blue-600">{e.years}</span>
                </li>
              ))}
            </ul>
            <Label className="mt-8 text-orange-700">Skills</Label>
            <ul className="mt-3 flex flex-wrap gap-2">
              {homeSkillChips.map((s) => (
                <li key={s}>
                  <Chip>{s}</Chip>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.06} className="border-t border-line py-8 lg:border-t-0 lg:border-r lg:px-8">
            <SectionTitle as="h2">Work process</SectionTitle>
            <div className="mt-6">
              <ProcessSteps steps={homeProcess} />
            </div>
          </Reveal>

          <Reveal delay={0.12} className="border-t border-line py-8 lg:border-t-0 lg:pl-8">
            <QuotePanel />
          </Reveal>
        </div>
      </section>

      {/* Let's work together */}
      <section aria-labelledby="together" className="wrap section-y">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <Reveal>
            <SectionTitle id="together" size="lg" sparkle>
              {profile.workTogether.title}
            </SectionTitle>
            {profile.workTogether.text.map((t) => (
              <p key={t} className="mt-4 max-w-[52ch] text-[16px] text-muted">
                {t}
              </p>
            ))}
            <div className="mt-6">
              <ContactRows />
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink to="/contact" arrow>
                Start a project
              </ButtonLink>
              <ButtonLink to="/services" variant="secondary">
                See services
              </ButtonLink>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <LaptopMockup src={eagles.thumb} alt="Eagle’s Hotel booking page: choose your room" />
          </Reveal>
        </div>
      </section>
    </>
  )
}
