import { LuDownload } from 'react-icons/lu'
import portrait from '../assets/me.jpg'
import { PageHeader } from '../components/PageHeader'
import { Reveal, RevealGroup, RevealItem } from '../components/motion'
import { Seo } from '../components/Seo'
import { Badge, ButtonLink, Label, SectionTitle } from '../components/ui'
import { education, experience } from '../content/experience'
import { profile } from '../content/profile'
import { languages, skillGroups } from '../content/skills'

export default function About() {
  return (
    <>
      <Seo title="About" description={`About ${profile.fullName}: experience, education and skills.`} path="/about" />
      <PageHeader label="About me" title="About" />

      <section aria-label="Bio" className="wrap section-y">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:items-start">
          <Reveal>
            {/* TODO(maki): replace with a sharper, larger portrait (at least 1200px wide). */}
            <img src={portrait} alt={profile.fullName} width={720} height={721} className="h-auto w-full max-w-[420px] rounded-md border border-line" />
            <p className="mt-3 font-script text-[44px] leading-none text-orange-700">{profile.signature}</p>
          </Reveal>
          <Reveal delay={0.08}>
            {profile.about.map((p) => (
              <p key={p} className="mb-4 text-[17px] text-ink">
                {p}
              </p>
            ))}
            <p className="text-[15px] text-muted">Languages: {languages.join(', ')}.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink to={profile.resumeUrl} download>
                <LuDownload aria-hidden="true" /> Download resume
              </ButtonLink>
              <ButtonLink to="/contact" variant="secondary" arrow>
                Contact me
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="experience" className="wrap section-y">
        <SectionTitle id="experience" sparkle>
          Experience
        </SectionTitle>
        <RevealGroup as="ol" className="relative mt-8 border-l border-ink pl-6 md:pl-10">
          {experience.map((e) => (
            <RevealItem as="li" key={e.title + e.period} className="relative pb-8 last:pb-0">
              <span aria-hidden="true" className="absolute top-1.5 -left-[31px] size-3 rounded-full border-2 border-ink bg-orange-500 md:-left-[47px]" />
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="nowrap-code text-[14px] font-semibold text-blue-600">{e.period}</span>
                <Badge tone={e.kind === 'Freelance' ? 'orange' : 'outline'}>{e.kind}</Badge>
              </div>
              <h3 className="mt-2 text-[19px] font-bold text-ink">{e.title}</h3>
              <p className="text-[15px] text-muted">
                {e.org}
                {e.place ? ` · ${e.place}` : ''}
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px] text-ink">
                {e.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      <section aria-labelledby="education" className="wrap section-y">
        <SectionTitle id="education">Education</SectionTitle>
        <ul className="mt-6 border-y border-line">
          {education.map((e) => (
            <li key={e.degree} className="flex flex-wrap items-baseline justify-between gap-3 py-4">
              <span>
                <span className="block text-[17px] font-bold text-ink">{e.degree}</span>
                <span className="text-muted">{e.school}</span>
              </span>
              <span className="nowrap-code font-semibold text-blue-600">{e.years}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="skills" className="wrap section-y">
        <SectionTitle id="skills">Skills</SectionTitle>
        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
          {skillGroups.map((g) => (
            <Reveal key={g.group}>
              <Label className="border-b border-ink pb-2 text-orange-700">{g.group}</Label>
              <ul className="mt-3 grid grid-cols-1 gap-1">
                {g.skills.map((s) => (
                  <li key={s.name} className="flex min-h-10 items-center gap-3 text-[16px] font-semibold text-ink">
                    <s.icon aria-hidden="true" size={20} className="text-blue-600" />
                    {s.name}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  )
}
