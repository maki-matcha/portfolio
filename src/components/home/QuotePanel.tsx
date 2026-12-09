import { profile } from '../../content/profile'
import { Sparkle } from '../ui'

/** The one solid electric-blue block on the page. Ivory text on blue ≈ 5:1. */
export function QuotePanel() {
  return (
    <figure className="flex h-full flex-col justify-between gap-10 rounded-md bg-blue-500 p-7 text-ivory md:p-9">
      <div>
        <span aria-hidden="true" className="display block text-[110px] leading-[0.7] text-orange-500">“</span>
        <blockquote className="mt-4 text-[26px] leading-[1.25] font-medium md:text-[30px]">{profile.quote}</blockquote>
        <figcaption className="mt-6">
          <span className="font-script text-[48px] leading-none">{profile.signature}</span>
        </figcaption>
      </div>
      <p className="label-caps flex items-start gap-2 text-[12px] leading-relaxed text-ivory">
        Let’s create something great together <Sparkle size={14} />
      </p>
    </figure>
  )
}
