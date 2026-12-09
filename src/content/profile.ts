// Everything here comes from public/resume.pdf unless marked TODO(maki).

export const profile = {
  fullName: 'Vincent Louise Collamat',
  nameLines: ['Vincent Louise', 'Collamat'] as const,
  firstName: 'Vincent',
  signature: 'Vincent',
  role: 'Web Developer',
  topLabel: 'Web Developer / Full-Stack Freelancer',
  location: 'Antique, Philippines',
  availability: 'Available for freelance',
  email: 'vl.collamat@gmail.com',
  github: 'https://github.com/maki-matcha',
  githubHandle: 'maki-matcha',
  linkedin: 'https://www.linkedin.com/in/vincent-louise-collamat-697434394',
  // TODO(maki): add Facebook / Instagram / other socials if you want them shown.
  resumeUrl: '/resume.pdf',
  // TODO(maki): confirm the response time you want to promise.
  responseTime: 'I usually reply within 24 hours, Monday to Saturday.',
  bio:
    'I build websites and web apps for businesses — from the first conversation about what you need to the day it goes live. ' +
    'Most recently I designed and built the booking site and front-desk system for a hotel in Antique.',
  heroBio: 'I design and build websites and web apps for businesses — from the first conversation to launch day, most recently for a hotel in Antique.',
  heroLine: 'Clear, fast websites that help small businesses get booked and get found.',
  quote: 'Good design is the part your customers never have to think about.',
  workTogether: {
    title: 'Let’s work together',
    text: [
      "Have a business that needs a website, a booking system or an online store? Tell me what you’re trying to do.",
      "I’ll reply with honest questions, a plan and a timeline — no jargon.",
    ],
  },
  // Long summary, adapted from the resume summary.
  about: [
    'I’m an entry-level web developer with a BS in Information Technology from St. Anthony’s College in Antique. I like the whole job: turning a business’s real requirements into a working system, then making the screens people use simple and calm.',
    'My first client project, Eagle’s Hotel, went from requirements to a live booking site with a front-desk console, signed QR passes and real-time updates. Before that I interned at TechnoPH Systems & Integration in Iloilo, mapping system flows and data routing for frontend applications.',
    'I work with AI-assisted tools such as Claude Code, which lets me move quickly while I stay responsible for every decision and line that ships.',
  ],
}

export type Profile = typeof profile
