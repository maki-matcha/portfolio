export type TimelineEntry = {
  period: string
  title: string
  org: string
  place?: string
  kind: 'Freelance' | 'Internship' | 'School project'
  points: string[]
}

/** From the resume, newest first. */
export const experience: TimelineEntry[] = [
  {
    period: '07/2026 – 11/2026',
    title: 'Freelance Full-Stack Web Developer',
    org: 'Eagle’s Hotel',
    place: 'San Jose de Buenavista, Antique',
    kind: 'Freelance',
    points: [
      'Delivered a hotel booking website from client requirements through launch.',
      'Built booking requests with front-desk chat, signed QR passes and staff consoles with React, Express and Prisma.',
    ],
  },
  {
    period: '02/2026 – 05/2026',
    title: 'Software Engineering Intern',
    org: 'TechnoPH Systems & Integration Inc.',
    place: 'Iloilo',
    kind: 'Internship',
    points: ['Mapped system flows and data routing to align business logic with frontend application architecture.'],
  },
  {
    period: '03/2026 – 04/2026',
    title: 'Frontend Developer — GrantTrack',
    org: 'Scholarship management system',
    kind: 'School project',
    points: ['Engineered complex navigation flows and developed the frontend with React and Chakra UI.'],
  },
  {
    period: '07/2025 – 11/2025',
    title: 'Frontend Developer — Capstone',
    org: 'IoT-based Smart Distress Signal',
    place: 'San Jose de Buenavista, Antique',
    kind: 'School project',
    points: ['Developed the patient and admin frontends, including a real-time live map, using PHP with AI-assisted tools.'],
  },
]

export type Education = { degree: string; school: string; years: string }

export const education: Education[] = [
  { degree: 'BS Information Technology', school: 'St. Anthony’s College', years: '2022 – 2026' },
  // TODO(maki): add certificates (e.g. TechnoPH training) only if you have proof to show.
]
