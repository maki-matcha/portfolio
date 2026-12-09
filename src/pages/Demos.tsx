import { Link } from 'react-router-dom'
import { LuArrowRight } from 'react-icons/lu'
import { DemoThumb } from '../components/DemoThumb'
import { PageHeader } from '../components/PageHeader'
import { RevealGroup, RevealItem } from '../components/motion'
import { Seo } from '../components/Seo'
import { Badge, NumberLabel } from '../components/ui'
import { demos, demosIntro } from '../content/demos'

export default function Demos() {
  return (
    <>
      <Seo title="Demos" description={demosIntro} path="/demos" />
      <PageHeader
        label="What I can build for you"
        title="Demos"
        intro={<>{demosIntro} Each is a working mini-site for a made-up business, with its own brand, colours and typeface — click around, add to cart, book a slot.</>}
      />
      <section aria-label="Demo sites" className="wrap section-y">
        <RevealGroup as="ul" className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {demos.map((d, i) => (
            <RevealItem as="li" key={d.slug} className={demos.length % 2 === 1 && i === demos.length - 1 ? 'md:col-span-2' : ''}>
              <Link
                to={d.path}
                className={`group flex h-full flex-col rounded-md border border-line bg-ivory p-3 transition hover:-translate-y-0.5 hover:border-orange-500 ${demos.length % 2 === 1 && i === demos.length - 1 ? 'lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-6' : ''}`}
              >
                <div className="relative aspect-[16/10] overflow-hidden rounded-sm border border-line">
                  <div className="size-full transition-transform duration-500 group-hover:scale-[1.04]">
                    <DemoThumb demo={d} />
                  </div>
                  <span className="absolute top-3 left-3">
                    <Badge tone="outline">Demo</Badge>
                  </span>
                </div>
                <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-4 px-1 pt-4 pb-1">
                  <NumberLabel n={i + 1} className="text-[52px] leading-none" />
                  <div>
                    <h2 className="text-[19px] font-bold text-ink">{d.brand}</h2>
                    <p className="label-caps mt-0.5 text-[11px] text-muted">{d.type}</p>
                    <p className="mt-2 text-[15px] text-muted">{d.pitch}</p>
                    <ul className="mt-3 flex flex-wrap gap-1.5">
                      {d.features.map((f) => (
                        <li key={f} className="rounded-full border border-line px-2.5 py-0.5 text-[12px] font-semibold text-[var(--chakra-colors-stone-700)]">
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <LuArrowRight aria-hidden="true" size={22} className="mt-2 text-ink transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            </RevealItem>
          ))}
        </RevealGroup>
        <p className="mt-8 text-[14px] text-muted">All demo businesses are fictional. Photos from Unsplash.</p>
      </section>
    </>
  )
}
