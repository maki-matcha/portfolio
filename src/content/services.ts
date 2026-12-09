import type { IconType } from 'react-icons'
import { LuLayoutTemplate, LuCalendarCheck, LuShoppingBag, LuWrench } from 'react-icons/lu'

export type Service = {
  title: string
  icon: IconType
  what: string
  forWho: string
  includes: string[]
  demo?: { label: string; to: string }
}

/** No prices — add them only when Vincent decides on them. TODO(maki): pricing, if wanted. */
export const services: Service[] = [
  {
    title: 'Business landing pages',
    icon: LuLayoutTemplate,
    what: 'A fast, good-looking site that says who you are, what you offer and how to reach you.',
    forWho: 'Cafés, shops, clinics and freelancers who need to be found on Google and Facebook.',
    includes: ['Mobile-first design', 'Menu, services or price list', 'Map, hours and contact', 'Basic SEO and sharing previews'],
    demo: { label: 'See the coffee shop demo', to: '/demos/coffee' },
  },
  {
    title: 'Booking and reservation systems',
    icon: LuCalendarCheck,
    what: 'Let customers pick a service, a time and a person — and give your staff a simple screen to manage it.',
    forWho: 'Hotels, salons, spas, clinics and studios that take appointments by phone or chat today.',
    includes: ['Service, staff and time-slot picking', 'Booking codes and confirmations', 'Staff / admin views', 'Email or QR confirmations'],
    demo: { label: 'See the booking demo', to: '/demos/booking' },
  },
  {
    title: 'Online stores and ordering',
    icon: LuShoppingBag,
    what: 'A catalogue with a cart and checkout, or a food menu with pickup and delivery ordering.',
    forWho: 'Small brands and restaurants selling through Messenger who want orders in one place.',
    includes: ['Product or menu pages', 'Filters, sorting and search', 'Cart and checkout flow', 'Order summary for you and the customer'],
    demo: { label: 'See the online store demo', to: '/demos/shop' },
  },
  {
    title: 'Redesigns and maintenance',
    icon: LuWrench,
    what: 'Refresh an old site so it works on phones and loads fast, then keep it updated.',
    forWho: 'Businesses whose site is slow, hard to update or looks dated.',
    includes: ['Speed and mobile fixes', 'Content and photo updates', 'Accessibility check', 'Monthly care, if you want it'],
    demo: { label: 'See the restaurant demo', to: '/demos/restaurant' },
  },
]

export const serviceProcess = [
  { step: 'Discover', text: 'A short call about your business, your customers and what the site must do.' },
  { step: 'Design', text: 'A clickable design you can review on your phone before any code is written.' },
  { step: 'Build', text: 'I build it, share progress links, and you test it as it grows.' },
  { step: 'Launch', text: 'Domain, hosting and a hand-over so you can update it yourself.' },
]

export const homeProcess = [
  { step: 'Discover', text: 'Learn your goals, customers and requirements.' },
  { step: 'Ideate', text: 'Plan the pages, flows and content.' },
  { step: 'Design', text: 'Shape a clear, on-brand interface.' },
  { step: 'Develop', text: 'Build it fast, responsive and accessible.' },
  { step: 'Deliver', text: 'Test, launch and hand over.' },
] as const
