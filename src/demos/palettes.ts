import type { CSSProperties } from 'react'

/**
 * Each demo is a separate fictional brand with its own palette and ONE typeface.
 * These are demo-only colours (not the portfolio brand, which lives in src/theme/tokens.ts).
 * They are applied as CSS variables (--d-*) on the demo's root element.
 */
export type DemoPalette = {
  bg: string; surface: string; fg: string; muted: string; line: string
  primary: string; onPrimary: string; error: string; accent: string; link: string; font: string; radius: string
  /** Tells the browser to draw native controls (select lists, checkboxes, scrollbars) light or dark. */
  scheme?: 'light' | 'dark'
}

export const palettes = {
  shop: {
    bg: '#F3ECE2', surface: '#FFFAF3', fg: '#2B2118', muted: '#5E5044', line: '#D9CCBB',
    primary: '#2F5D46', onPrimary: '#FFFFFF', error: '#B3261E', accent: '#B8643A', link: '#2F5D46',
    font: `'Fraunces Variable', Georgia, serif`, radius: '4px',
  },
  booking: {
    bg: '#F8EFEC', surface: '#FFFFFF', fg: '#2C1E28', muted: '#5F4C59', line: '#E5D3CE',
    primary: '#6B2D57', onPrimary: '#FFFFFF', error: '#B3261E', accent: '#D99A8E', link: '#6B2D57',
    font: `'Jost Variable', system-ui, sans-serif`, radius: '999px',
  },
  coffee: {
    bg: '#F2EADC', surface: '#FBF6EC', fg: '#24170F', muted: '#5C4A3C', line: '#DCCDB6',
    primary: '#8A4A24', onPrimary: '#FFFFFF', error: '#B3261E', accent: '#55703F', link: '#7A3F1D',
    font: `'Bricolage Grotesque Variable', system-ui, sans-serif`, radius: '10px',
  },
  restaurant: {
    bg: '#FFF7E8', surface: '#FFFFFF', fg: '#2A2316', muted: '#5D533F', line: '#EADBBE',
    primary: '#2F6B3F', onPrimary: '#FFFFFF', error: '#B3261E', accent: '#F2B33D', link: '#2F6B3F',
    font: `'Nunito Variable', system-ui, sans-serif`, radius: '14px',
  },
  pc: {
    bg: '#0E1116', surface: '#161B23', fg: '#EEF1F6', muted: '#A7B0BF', line: '#2A3240',
    primary: '#C6F432', onPrimary: '#0E1116', error: '#FF7A7A', accent: '#5CC8FF', link: '#C6F432',
    font: `'Space Grotesk Variable', system-ui, sans-serif`, radius: '8px', scheme: 'dark',
  },
  clinic: {
    bg: '#F3F8F8', surface: '#FFFFFF', fg: '#0F2A33', muted: '#4A6670', line: '#D2E2E5',
    primary: '#0B6E74', onPrimary: '#FFFFFF', error: '#B3261E', accent: '#E8935A', link: '#0B6E74',
    font: `'Plus Jakarta Sans Variable', system-ui, sans-serif`, radius: '12px',
  },
} satisfies Record<string, DemoPalette>

export const paletteVars = (p: DemoPalette) =>
  ({
    '--d-bg': p.bg, '--d-surface': p.surface, '--d-fg': p.fg, '--d-muted': p.muted, '--d-line': p.line,
    '--d-primary': p.primary, '--d-on-primary': p.onPrimary, '--d-error': p.error, '--d-accent': p.accent, '--d-link': p.link,
    '--d-font': p.font, '--d-radius': p.radius,
    colorScheme: p.scheme ?? 'light',
  }) as CSSProperties
