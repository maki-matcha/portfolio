import xray from '../../assets/demos/clinic/xray.webp'
import ultrasound from '../../assets/demos/clinic/ultrasound.webp'
import ct from '../../assets/demos/clinic/ct.webp'
import mri from '../../assets/demos/clinic/mri.webp'
import mammography from '../../assets/demos/clinic/mammography.webp'

export type Exam = {
  id: string
  name: string
  short: string
  text: string
  minutes: string
  priceFrom: number
  referral: 'required' | 'recommended' | 'not needed'
  resultsIn: string
  image: string
  alt: string
  prep: string[]
}

/** General preparation only — the demo always tells patients their doctor's instructions come first. */
export const exams: Exam[] = [
  {
    id: 'xray',
    name: 'Digital X-ray',
    short: 'X-ray',
    text: 'Chest, bones, joints and spine. Quick, walk-in friendly.',
    minutes: '10–15 min',
    priceFrom: 450,
    referral: 'not needed',
    resultsIn: 'Same day',
    image: xray,
    alt: 'Chest X-ray showing the ribs, lungs and heart',
    prep: [
      'No fasting needed.',
      'Wear clothes without metal (zippers, buttons, underwire) or change into our gown.',
      'Remove jewellery, hairpins and eyeglasses before the exam.',
      'Tell the radiologic technologist if you are or might be pregnant.',
    ],
  },
  {
    id: 'ultrasound',
    name: 'Ultrasound',
    short: 'ultrasound',
    text: 'Abdomen, pelvis, thyroid, breast and more. No radiation.',
    minutes: '20–40 min',
    priceFrom: 1200,
    referral: 'recommended',
    resultsIn: 'Same day',
    image: ultrasound,
    alt: 'Ultrasound machine with a monitor and probes',
    prep: [
      'Whole abdomen: no food for 6–8 hours before. Sips of water are fine.',
      'Pelvic: drink 4–6 glasses of water an hour before and don’t empty your bladder.',
      'Thyroid and breast: no special preparation.',
      'Bring any previous ultrasound results so we can compare.',
    ],
  },
  {
    id: 'ct',
    name: 'CT scan',
    short: 'CT scan',
    text: 'Detailed cross-section images of the head, chest and abdomen.',
    minutes: '15–30 min',
    priceFrom: 6500,
    referral: 'required',
    resultsIn: '24 hours',
    image: ct,
    alt: 'Technologist positioning a patient in a CT scanner',
    prep: [
      'Plain CT: no special preparation.',
      'With contrast: no food for 4 hours before, and bring a creatinine result from the last 3 months.',
      'Tell us about allergies, kidney problems, diabetes medicines or pregnancy.',
      'Arrive 30 minutes early to fill in the screening form.',
    ],
  },
  {
    id: 'mri',
    name: 'MRI',
    short: 'MRI',
    text: 'Brain, spine and joints in fine detail, without radiation.',
    minutes: '30–60 min',
    priceFrom: 12000,
    referral: 'required',
    resultsIn: '24–48 hours',
    image: mri,
    alt: 'MRI scanner in a bright room',
    prep: [
      'Tell us before booking if you have a pacemaker, implants, clips or metal fragments.',
      'Leave jewellery, watches, cards and hairpins at home or in our lockers.',
      'If closed spaces make you anxious, tell us — we’ll talk you through it.',
      'Arrive 30 minutes early for screening and changing.',
    ],
  },
  {
    id: 'mammo',
    name: 'Mammography',
    short: 'mammogram',
    text: 'Digital breast imaging, done by female technologists.',
    minutes: '15–20 min',
    priceFrom: 2200,
    referral: 'recommended',
    resultsIn: '24 hours',
    image: mammography,
    alt: 'Technologist helping a patient at a mammography machine',
    prep: [
      'Don’t use deodorant, powder or lotion on your chest or underarms that day.',
      'If you still have periods, the week after your period is usually most comfortable.',
      'Wear a two-piece outfit so you only need to change your top.',
      'Bring previous mammograms or reports if you have them.',
    ],
  },
]

export const team = [
  { name: 'Dr. Yela Ramos', role: 'Medical director · Women’s imaging', creds: 'MD, FPCR', initials: 'YR' },
  { name: 'Dr. Paolo Villanueva', role: 'CT and MRI', creds: 'MD, DPBR', initials: 'PV' },
  { name: 'Dr. Andrea Lim', role: 'Ultrasound', creds: 'MD, DPBR', initials: 'AL' },
]

export const faqs = [
  { q: 'Do I need a doctor’s referral?', a: 'For X-rays, no. For CT and MRI, yes — it tells the radiologist what to look for. For ultrasound and mammography it’s recommended, and we can still book you without one.' },
  { q: 'Do you accept HMOs?', a: 'Yes, most major HMOs. Bring your HMO card, a valid ID and your approved letter of authorization (LOA) on the day.' },
  { q: 'How will I get my results?', a: 'We text you when your report is signed. Check it here with your result code and birth date, or pick up the printed films and report at the front desk.' },
  { q: 'Is the radiation from X-ray and CT safe?', a: 'We use the lowest dose that still gives a clear image. Ultrasound and MRI use no radiation at all. Always tell us if you might be pregnant.' },
]

/** Demo-only result codes for the lookup. Matches only when the birth date matches too. */
export const demoResults: Record<string, { birth: string; exam: string; status: 'ready' | 'reading'; date: string; reader?: string; eta?: string }> = {
  'CY-7K3Q9': { birth: '1990-01-15', exam: 'Chest X-ray (PA view)', status: 'ready', date: 'Taken today, 9:20 AM', reader: 'Dr. Paolo Villanueva, MD, DPBR' },
  'CY-4MW2P': { birth: '1985-06-30', exam: 'Whole abdomen ultrasound', status: 'reading', date: 'Taken today, 10:05 AM', eta: 'about 4:00 PM today' },
}

export const hours = [
  ['Monday – Friday', '7:00 AM – 7:00 PM'],
  ['Saturday', '7:00 AM – 3:00 PM'],
  ['Sunday & holidays', 'Closed'],
]
