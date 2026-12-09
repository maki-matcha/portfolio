import { palettes, type DemoPalette } from '../demos/palettes'
import { caseStudies } from './projects'
import shopHero from '../assets/demos/shop/hero.webp'
import bookingHero from '../assets/demos/booking/hero.webp'
import coffeeHero from '../assets/demos/coffee/hero.webp'
import restaurantHero from '../assets/demos/restaurant/hero.webp'
import pcHero from '../assets/demos/pc/hero.webp'
import clinicHero from '../assets/demos/clinic/hero.webp'

export type DemoMeta = {
  slug: 'shop' | 'booking' | 'coffee' | 'restaurant' | 'pc' | 'clinic'
  path: string
  brand: string
  type: string
  cardType: string
  pitch: string
  features: string[]
  /** Swatches for the index card (the demo's own palette). */
  swatch: DemoPalette
  hero: string
}

export const demosIntro = 'Sample sites showing what I can build for your business.'

export const demos: DemoMeta[] = [
  {
    slug: 'shop',
    path: '/demos/shop',
    brand: 'Habi Home',
    type: 'Online store',
    cardType: 'E-commerce demo',
    pitch: 'Handwoven Filipino home goods with filters, a cart drawer and a full checkout flow.',
    features: ['Category + price filters', 'Stable sorting', 'Product dialog', 'Cart drawer', 'Checkout'],
    swatch: palettes.shop,
    hero: shopHero,
  },
  {
    slug: 'booking',
    path: '/demos/booking',
    brand: 'Suklay Salon & Spa',
    type: 'Appointment booking',
    cardType: 'Booking demo',
    pitch: 'Pick a service, a stylist, a date and a time — then get a booking code.',
    features: ['Service picker', 'Staff picker', 'Calendar', 'Time slots', 'Booking code'],
    swatch: palettes.booking,
    hero: bookingHero,
  },
  {
    slug: 'coffee',
    path: '/demos/coffee',
    brand: 'Bukid Brew',
    type: 'Coffee shop',
    cardType: 'Café website demo',
    pitch: 'A neighbourhood café site for local beans from Benguet and Batangas.',
    features: ['Photo hero', 'Tabbed menu', 'Bean origins', 'Hours + map', 'Pickup CTA'],
    swatch: palettes.coffee,
    hero: coffeeHero,
  },
  {
    slug: 'restaurant',
    path: '/demos/restaurant',
    brand: 'Kusina ni Lola',
    type: 'Food ordering',
    cardType: 'Ordering demo',
    pitch: 'Filipino home cooking with add-to-order, pickup or delivery, and an order summary.',
    features: ['Menu by category', 'Quantity stepper', 'Order cart', 'Pickup / delivery', 'Confirmation'],
    swatch: palettes.restaurant,
    hero: restaurantHero,
  },
  {
    slug: 'pc',
    path: '/demos/pc-parts',
    brand: 'Piyesa PC',
    type: 'PC parts store',
    cardType: 'Tech store demo',
    pitch: 'A PC components shop with a parts catalogue, a build planner that checks compatibility and wattage, and checkout.',
    features: ['Spec filters', 'Build planner', 'Compatibility check', 'Wattage estimate', 'Cart + checkout'],
    swatch: palettes.pc,
    hero: pcHero,
  },
  {
    slug: 'clinic',
    path: '/demos/radiology',
    brand: 'Clinic ni Yela',
    type: 'Radiology clinic',
    cardType: 'Clinic website demo',
    pitch: 'A diagnostic imaging clinic with exam prep guides, appointment requests with a referral, and an online results check.',
    features: ['Exam guide + prep', 'Appointment request', 'Referral upload', 'Results lookup', 'Radiologist team'],
    swatch: palettes.clinic,
    hero: clinicHero,
  },
]

/** One walk-through order for Previous / Next bars: Eagles → Shop → Booking → Coffee → Restaurant → PC parts → Clinic → Eagles. */
export const projectSequence: { path: string; name: string; type: string; image: string }[] = [
  { path: '/work/eagles-hotel', name: 'Eagle’s Hotel', type: 'Client project', image: caseStudies[0].cover },
  ...demos.map((d) => ({ path: d.path, name: d.brand, type: d.cardType, image: d.hero })),
]
