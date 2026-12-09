import eaglesCover from '../assets/work/eagles/1-cover.webp'
import eaglesHome from '../assets/work/eagles/0-home.webp'
import eaglesFeatures from '../assets/work/eagles/2-features.webp'
import eaglesRooms from '../assets/work/eagles/3-rooms.webp'
import eaglesGallery from '../assets/work/eagles/4-gallery-and-halls.webp'
import eaglesQr from '../assets/work/eagles/4-qr-pass.webp'
import eaglesMobile from '../assets/work/eagles/5-mobile-home.webp'
import technodtr from '../assets/work/college/technodtr.webp'
import crud from '../assets/work/college/crudnimaki.webp'
import granttrack from '../assets/work/college/granttrack.webp'

export type Shot = { src: string; alt: string; caption: string; tall?: boolean }

export type CaseStudy = {
  slug: string
  path: string
  name: string
  type: string
  badge: 'Client project'
  summary: string
  cover: string
  thumb: string
  liveUrl?: string
  overview: { client: string; role: string; timeline: string; stack: string[] }
  problem: string[]
  solution: string
  features: { title: string; text: string }[]
  process: { step: string; text: string }[]
  screenshots: Shot[]
  outcome: string[]
}

/** Client work. Add a new case study by adding an object here (see README). */
export const caseStudies: CaseStudy[] = [
  {
    slug: 'eagles-hotel',
    path: '/work/eagles-hotel',
    name: 'Eagle’s Hotel',
    type: 'Hotel booking website',
    badge: 'Client project',
    summary:
      'A direct-booking website and front-desk system for a hotel in San Jose de Buenavista, Antique — from first requirements to a live site.',
    cover: eaglesCover,
    thumb: eaglesHome,
    liveUrl: 'https://eagleshotelantique.com',
    overview: {
      client: 'Eagle’s Hotel, San Jose de Buenavista, Antique',
      role: 'Freelance full-stack web developer (design, frontend, backend, deployment)',
      timeline: 'July – November 2026',
      stack: ['React', 'Vite', 'Node.js', 'Express', 'Prisma', 'MySQL', 'WebSockets', 'Hostinger'],
    },
    problem: [
      'Guests — including visitors from abroad — had no website to find the hotel, see its rooms or check prices.',
      'Every booking happened by phone or walk-in, with no way to request a room online.',
      'Front-desk staff tracked rooms, walk-ins and the day’s payments by hand, with no shared, live view of the building.',
    ],
    solution:
      'A bilingual (English / Filipino) booking site where guests browse rooms and send a booking request that opens a conversation with the front desk, plus role-based consoles for the front desk, admin and owner. At the client’s request there is no online card payment: the desk agrees payment in the conversation, records it when it arrives, and the guest receives a signed QR pass.',
    features: [
      { title: 'Booking requests + desk chat', text: 'Guests pick a room and dates, see an estimated price, and send a request that becomes a conversation with the front desk.' },
      { title: 'Signed QR pass', text: 'Once payment is recorded, the guest gets a cryptographically signed QR pass on screen and by email.' },
      { title: 'Front-desk QR check-in', text: 'Staff scan the guest’s pass, read the booking back and confirm check-in in seconds.' },
      { title: 'Three staff consoles', text: 'Front desk, admin and super-admin each have their own protected console, with an audit log.' },
      { title: 'Live floor plans', text: 'Per-room inventory for 93 rooms with live availability pushed to every screen over WebSockets.' },
      { title: 'Walk-ins and the day’s record', text: 'Counter walk-ins, a printable daily takings-and-expenses record and a payments-verification ledger.' },
      { title: 'English / Filipino', text: 'A language switcher for guests, with the choice remembered on their device.' },
      { title: 'SEO and sign-in', text: 'Sitemap, robots and Open Graph image for search and sharing; Google sign-in for guests.' },
    ],
    process: [
      { step: 'Discover', text: 'Sat down with the owner and front desk to list how bookings, check-ins and payments really happen.' },
      { step: 'Design', text: 'Mapped the guest booking flow and the desk’s daily routine, then designed both on paper and in Figma.' },
      { step: 'Build', text: 'Built the React frontend and Express + Prisma API, testing the two-device QR scan on real phones.' },
      { step: 'Launch', text: 'Deployed to Hostinger with a MySQL database and the hotel’s own domain, then iterated on staff feedback.' },
    ],
    screenshots: [
      { src: eaglesRooms, alt: 'Eagle’s Hotel room list with rates and amenities', caption: 'Step 1 of booking: rooms and rates, with the signature suite featured first.' },
      { src: eaglesFeatures, alt: 'Six-step guest journey from booking to check-in', caption: 'The guest journey, from “Book a room” to check-in.' },
      { src: eaglesQr, alt: 'Signed QR booking pass', caption: 'The signed QR pass the front desk scans at check-in.' },
      { src: eaglesGallery, alt: 'Gallery and function halls page', caption: 'Gallery and function halls.' },
      { src: eaglesMobile, alt: 'Eagle’s Hotel home page on a phone', caption: 'The home page on a phone.', tall: true },
    ],
    outcome: [
      'Live at eagleshotelantique.com on the hotel’s own domain.',
      'Guests can browse rooms and request a booking any time, in English or Filipino.',
      'The front desk checks guests in by scanning a QR pass and sees the whole building live.',
      // TODO(maki): add a real result from the client (bookings per week, time saved, a short quote).
    ],
  },
]

export type CollegeProject = {
  name: string
  type: string
  period: string
  role: string
  text: string
  stack: string[]
  image?: string
  status?: string
}

/** School and internship projects — shown separately from client work. */
export const collegeProjects: CollegeProject[] = [
  {
    name: 'Smart Distress Signal (Capstone)',
    type: 'IoT emergency response system',
    period: '07/2025 – 11/2025',
    role: 'Frontend developer',
    text: 'An IoT-based smart distress signal for faster emergency response in San Jose de Buenavista. I built the patient and admin frontends, including a real-time live map.',
    stack: ['PHP', 'IoT', 'Live map'],
    // TODO(maki): add a screenshot of the capstone (src/assets/work/college/).
  },
  {
    name: 'GrantTrack',
    type: 'Scholarship management system',
    period: '03/2026 – 04/2026',
    role: 'Frontend developer',
    text: 'A web system for managing scholarship programs. I engineered the navigation flows and built the frontend.',
    stack: ['React', 'Chakra UI', 'MERN'],
    image: granttrack,
  },
  {
    name: 'TechnoDTR',
    type: 'Intern daily time record',
    period: 'TechnoPH internship', // TODO(maki): exact dates
    role: 'Frontend developer',
    text: 'A daily time record dashboard for interns with time-log entries, approvals and attendance summaries.',
    stack: ['React', 'Chakra UI'],
    image: technodtr,
  },
  {
    name: 'Issue Tracker CRUD',
    type: 'QA anomaly log',
    period: 'TechnoPH internship', // TODO(maki): exact dates
    role: 'Frontend & backend',
    text: 'My first full CRUD app in React: QA testers log anomalies, then search, filter and update them.',
    stack: ['React', 'Chakra UI', 'Node.js'],
    image: crud,
  },
  {
    name: 'AuxiliumAI',
    type: 'AI ticket triage',
    period: 'TechnoPH internship', // TODO(maki): exact dates, and is it still "in testing"?
    role: 'Research & development',
    text: 'An AI-assisted triage dashboard that sorts and prioritises incoming support tickets.',
    stack: ['MERN', 'Python'],
    status: 'In testing',
    // TODO(maki): the old screenshot is only 261×169px — add a bigger one.
  },
]
