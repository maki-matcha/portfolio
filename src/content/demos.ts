import { palettes, type DemoPalette } from '../demos/palettes'

export type DemoMeta = {
  slug: 'shop' | 'booking' | 'coffee' | 'restaurant'
  path: string
  brand: string
  type: string
  cardType: string
  pitch: string
  features: string[]
  /** Swatches for the index card (the demo's own palette). */
  swatch: DemoPalette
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
  },
]

/** One walk-through order for Previous / Next bars: Eagles → Shop → Booking → Coffee → Restaurant → Eagles. */
export const projectSequence = [
  { path: '/work/eagles-hotel', name: 'Eagle’s Hotel', type: 'Client project' },
  ...demos.map((d) => ({ path: d.path, name: d.brand, type: d.cardType })),
]
