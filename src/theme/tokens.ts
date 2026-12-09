/**
 * Brand tokens — the ONLY place portfolio colours, fonts and radii are defined.
 * Fed into Chakra (src/theme/system.ts), which exposes them as CSS variables
 * (--chakra-colors-*), which Tailwind's @theme reads (src/index.css).
 *
 * Contrast (checked):
 *  - white / ivory on blue.500 ≈ 5.1:1  → OK for text and buttons
 *  - ink on ivory ≈ 16.6:1, ink on orange.500 ≈ 7.3:1 → text on orange is always ink
 *  - orange.500 on ivory ≈ 2.3:1 → NEVER use orange.500 for text; use orange.700 (≈5.1:1)
 */

export const ivory = '#FFFCF6'
export const ink = '#0F1A3D'

/** Electric blue — primary (30%). 500 is the brand value. */
export const blue = {
  50: '#EEF2FF',
  100: '#DCE4FF',
  200: '#B9C9FF',
  300: '#8AA5FF',
  400: '#5C80FF',
  500: '#2E5BFF',
  600: '#1F47E0',
  700: '#1A39B3',
  800: '#172F8A',
  900: '#142766',
} as const

/** Sunset orange — accent (10%). 500 is the brand value; 700 is the text-safe shade. */
export const orange = {
  50: '#FFF5EC',
  100: '#FFE8D4',
  200: '#FFCFA8',
  300: '#FFB47A',
  400: '#FF9F5A',
  500: '#FF8A3D',
  600: '#EA6A1A',
  700: '#C2410C',
  800: '#9A3412',
  900: '#7C2D12',
} as const

/** Ink scale for text, outlines and hairlines. */
export const stone = {
  50: '#F4F3EF',
  100: '#E7E6E1',
  200: '#CFD0D6',
  300: '#A9ADBC',
  400: '#7A8098',
  500: '#525A78',
  600: '#3B4463',
  700: '#29324F',
  800: '#1B2445',
  900: ink,
} as const

export const fonts = {
  display: `'Anton', 'Impact', 'Arial Narrow', sans-serif`,
  script: `'Allura', 'Brush Script MT', cursive`,
  body: `'Inter Variable', 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif`,
} as const

export const radii = {
  sm: '6px',
  md: '12px',
  lg: '20px',
  full: '9999px',
} as const

export const layout = {
  maxWidth: '1240px',
  gutter: '20px',
  gutterMd: '32px',
  sectionY: '48px',
  sectionYPhone: '32px',
} as const
