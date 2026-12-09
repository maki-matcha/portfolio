import ogDefault from '../assets/work/eagles/1-cover.webp'
import { profile } from '../content/profile'

/**
 * Per-page <title>, description and Open Graph tags.
 * React 19 hoists <title>/<meta>/<link> into <head>, so no helmet library is needed.
 */
export function Seo({ title, description, image = ogDefault, path = '' }: { title: string; description: string; image?: string; path?: string }) {
  const full = title === profile.fullName ? `${profile.fullName} · ${profile.role}` : `${title} · ${profile.fullName}`
  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  const img = image.startsWith('http') ? image : origin + image
  return (
    <>
      <title>{full}</title>
      <meta name="description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:title" content={full} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={img} />
      <meta property="og:url" content={origin + path} />
      <meta name="twitter:card" content="summary_large_image" />
      <link rel="canonical" href={origin + path} />
    </>
  )
}
