import { createSystem, defaultConfig, defineConfig, defineRecipe } from '@chakra-ui/react'
import { blue, fonts, ink, stone, ivory, orange, radii } from './tokens'

const scale = (s: Record<string | number, string>) =>
  Object.fromEntries(Object.entries(s).map(([k, v]) => [k, { value: v }]))

/**
 * Buttons: one height everywhere (40px desktop, 44px touch / ≤860px), 15px bold.
 * Three levels + inverted pair for the blue band, plus "demo*" variants that read
 * each demo's own CSS variables (--d-*), so demos keep their own palette.
 */
const button = defineRecipe({
  base: {
    fontFamily: 'body',
    fontWeight: '700',
    letterSpacing: '0',
    borderRadius: 'full',
    borderWidth: '1.5px',
    transitionProperty: 'background-color, color, border-color, transform',
    transitionDuration: '160ms',
    '& .btn-arrow': { transition: 'transform 180ms ease' },
    '&:hover .btn-arrow': { transform: 'translateX(4px)' },
    _focusVisible: { outline: '2px solid', outlineColor: 'blue.500', outlineOffset: '3px' },
  },
  variants: {
    size: {
      md: { h: '40px', minW: '40px', px: '20px', fontSize: '15px', gap: '8px', _touch: { h: '44px' } },
      lg: { h: '52px', minW: '52px', px: '28px', fontSize: '17px', gap: '10px' },
    },
    variant: {
      primary: {
        bg: 'blue.500',
        color: 'white',
        borderColor: 'blue.500',
        _hover: { bg: 'blue.600', borderColor: 'blue.600' },
      },
      secondary: {
        bg: 'ivory',
        color: 'ink',
        borderColor: 'ink',
        _hover: { bg: 'white', borderColor: 'orange.500' },
      },
      tertiary: {
        bg: 'transparent',
        color: 'blue.600',
        borderColor: 'transparent',
        px: '4px',
        _hover: { textDecoration: 'underline', textUnderlineOffset: '4px' },
      },
      onBlue: {
        bg: 'white',
        color: 'blue.600',
        borderColor: 'white',
        _hover: { bg: 'blue.50' },
      },
      onBlueOutline: {
        bg: 'transparent',
        color: 'white',
        borderColor: 'white',
        _hover: { bg: 'whiteAlpha.200' },
      },
      demoPrimary: {
        bg: 'var(--d-primary)',
        color: 'var(--d-on-primary)',
        borderColor: 'var(--d-primary)',
        borderRadius: 'var(--d-radius)',
        fontFamily: 'var(--d-font)',
        _hover: { filter: 'brightness(0.92)' },
      },
      demoSecondary: {
        bg: 'var(--d-surface)',
        color: 'var(--d-fg)',
        borderColor: 'var(--d-fg)',
        borderRadius: 'var(--d-radius)',
        fontFamily: 'var(--d-font)',
        _hover: { borderColor: 'var(--d-primary)' },
      },
      demoTertiary: {
        bg: 'transparent',
        color: 'var(--d-link)',
        borderColor: 'transparent',
        px: '4px',
        fontFamily: 'var(--d-font)',
        _hover: { textDecoration: 'underline', textUnderlineOffset: '4px' },
      },
    },
  },
  defaultVariants: { size: 'md', variant: 'primary' },
})

const config = defineConfig({
  cssVarsPrefix: 'chakra',
  conditions: {
    touch: '@media (pointer: coarse), (max-width: 860px)',
  },
  theme: {
    tokens: {
      colors: {
        ivory: { value: ivory },
        ink: { value: ink },
        blue: scale(blue),
        orange: scale(orange),
        stone: scale(stone),
      },
      fonts: {
        display: { value: fonts.display },
        script: { value: fonts.script },
        body: { value: fonts.body },
        heading: { value: fonts.display },
      },
      radii: {
        sm: { value: radii.sm },
        md: { value: radii.md },
        lg: { value: radii.lg },
        full: { value: radii.full },
      },
    },
    recipes: { button },
  },
  globalCss: {
    html: { scrollBehavior: 'smooth', colorPalette: 'blue' },
    body: {
      bg: 'ivory',
      color: 'ink',
      fontFamily: 'body',
      fontSize: '16px',
      lineHeight: '1.6',
      fontVariantNumeric: 'tabular-nums',
    },
    'a': { color: 'inherit', textDecoration: 'none' },
    '::selection': { bg: 'blue.100', color: 'ink' },
    ':focus-visible': { outline: '2px solid', outlineColor: 'blue.500', outlineOffset: '2px' },
  },
})

export const system = createSystem(defaultConfig, config)
