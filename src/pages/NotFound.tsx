import { Seo } from '../components/Seo'
import { ButtonLink, Sparkle } from '../components/ui'

export default function NotFound() {
  return (
    <section className="wrap section-y @container" aria-labelledby="nf">
      <Seo title="Page not found" description="This page doesn’t exist." />
      <p aria-hidden="true" className="display text-center text-[44cqw] leading-[0.85] text-blue-500">
        404
      </p>
      <div className="mx-auto -mt-[4cqw] max-w-[520px] text-center">
        <h1 id="nf" className="display inline-flex items-center gap-3 text-[40px] text-ink md:text-[56px]">
          Lost the plot <Sparkle size={24} spin />
        </h1>
        <p className="mt-3 text-muted">That page doesn’t exist — maybe it moved, or the link has a typo.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <ButtonLink to="/" arrow>
            Back home
          </ButtonLink>
          <ButtonLink to="/work" variant="secondary">
            See my work
          </ButtonLink>
        </div>
      </div>
    </section>
  )
}
