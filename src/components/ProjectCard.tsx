import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { LuArrowRight } from 'react-icons/lu'
import { Badge, NumberLabel } from './ui'

/**
 * Flat card: screenshot on top (zooms to ~1.04 on hover), then big blue number, name, type, arrow.
 * Hover lifts 2px and warms the border to orange — no shadow.
 * `featured` = light tint + badge + primary-button styling (Eagle's Hotel only).
 */
export function ProjectCard({
  to,
  n,
  name,
  type,
  badge,
  featured = false,
  image,
  media,
  alt = '',
}: {
  to: string
  n: number
  name: string
  type: string
  badge: string
  featured?: boolean
  image?: string
  media?: ReactNode
  alt?: string
}) {
  return (
    <Link
      to={to}
      data-maki-platform
      data-maki-peek
      className={`group flex h-full flex-col rounded-md border p-3 transition duration-200 hover:-translate-y-0.5 hover:border-orange-500 focus-visible:border-orange-500 ${
        featured ? 'border-blue-200 bg-blue-50' : 'border-line bg-ivory'
      }`}
    >
      <div className="relative aspect-[16/10] overflow-hidden rounded-sm border border-line bg-white">
        {image ? (
          <img src={image} alt={alt} loading="lazy" decoding="async" className="size-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]" />
        ) : (
          <div className="size-full transition-transform duration-500 ease-out group-hover:scale-[1.04]">{media}</div>
        )}
        <span className="absolute top-3 left-3">
          <Badge tone={featured ? 'orange' : 'outline'}>{badge}</Badge>
        </span>
      </div>
      <div className="flex flex-1 items-center gap-4 px-1 pt-4 pb-1">
        <NumberLabel n={n} className="text-[52px] leading-none" />
        <div className="min-w-0 flex-1">
          <h3 className="text-[17px] leading-tight font-bold text-ink">{name}</h3>
          <p className="label-caps mt-1 text-[11px] text-muted">{type}</p>
        </div>
        {featured ? (
          <span className="inline-flex h-10 items-center gap-2 rounded-full bg-blue-500 px-4 text-[15px] font-bold text-white">
            <span className="hidden sm:inline">View project</span>
            <LuArrowRight aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1" />
          </span>
        ) : (
          <LuArrowRight aria-hidden="true" size={22} className="shrink-0 text-ink transition-transform duration-200 group-hover:translate-x-1" />
        )}
      </div>
    </Link>
  )
}
