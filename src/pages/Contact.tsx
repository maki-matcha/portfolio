import { Button } from '@chakra-ui/react'
import { LuCopy, LuMail } from 'react-icons/lu'
import { ContactRows, copyEmail } from '../components/ContactRows'
import { PageHeader } from '../components/PageHeader'
import { Reveal } from '../components/motion'
import { Seo } from '../components/Seo'
import { Label, Sparkle } from '../components/ui'
import { profile } from '../content/profile'

export default function Contact() {
  const subject = encodeURIComponent('Website project enquiry')
  return (
    <>
      <Seo title="Contact" description={`Email ${profile.fullName} about a website, booking system or online store.`} path="/contact" />
      <PageHeader
        label="Say hello"
        title="Contact"
        intro="The fastest way to reach me is email. Tell me a little about your business, what you need, and when you’d like it live."
      />
      <section aria-label="Contact details" className="wrap section-y">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <Reveal>
            <Label className="text-orange-700">Email me</Label>
            <p className="display mt-2 text-[clamp(28px,7.4vw,60px)] leading-none break-all text-blue-500">{profile.email}</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button asChild size="lg">
                <a href={`mailto:${profile.email}?subject=${subject}`}>
                  <LuMail aria-hidden="true" /> Write an email
                </a>
              </Button>
              <Button variant="secondary" onClick={copyEmail}>
                <LuCopy aria-hidden="true" /> Copy address
              </Button>
            </div>
            <div className="mt-10">
              <ContactRows extended />
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="rounded-md bg-blue-500 p-7 text-ivory md:p-9">
              <Label className="inline-flex items-center gap-2 text-ivory">
                What to include <Sparkle size={14} />
              </Label>
              <ol className="mt-5 space-y-4">
                {[
                  'Your business and who your customers are',
                  'What the site should do (book, sell, inform…)',
                  'Any sites you like the look of',
                  'Your timeline and a rough budget, if you have one',
                ].map((t, i) => (
                  <li key={t} className="grid grid-cols-[40px_minmax(0,1fr)] gap-2">
                    <span className="display text-[28px] leading-none text-orange-500" aria-hidden="true">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[17px]">{t}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-8 font-script text-[44px] leading-none">{profile.signature}</p>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
