import haircut from '../../assets/demos/booking/haircut.webp'
import blowdry from '../../assets/demos/booking/blowdry.webp'
import massage from '../../assets/demos/booking/massage.webp'
import nails from '../../assets/demos/booking/nails.webp'
import keratin from '../../assets/demos/booking/keratin.webp'
import hilot from '../../assets/demos/booking/hilot.webp'

export type Area = 'Hair' | 'Spa' | 'Nails'
export type Service = { id: string; name: string; area: Area; minutes: number; price: number; text: string; image?: string }
export type Staff = { id: string; name: string; role: string; areas: Area[]; off: number[] /* weekday numbers */ }

export const services: Service[] = [
  { id: 'cut', name: 'Haircut & blow-dry', area: 'Hair', minutes: 60, price: 650, text: 'Consultation, wash, cut and a smooth blow-dry finish.', image: blowdry },
  { id: 'spa', name: 'Hair spa ritual', area: 'Hair', minutes: 75, price: 900, text: 'Deep-conditioning mask, scalp massage and steam.', image: haircut },
  { id: 'keratin', name: 'Keratin smoothing', area: 'Hair', minutes: 150, price: 3200, text: 'Frizz-free, glossy hair that lasts up to three months.', image: keratin },
  { id: 'stone', name: 'Hot-stone massage', area: 'Spa', minutes: 90, price: 1500, text: 'Warm basalt stones melt tension in back, neck and shoulders.', image: massage },
  { id: 'hilot', name: 'Hilot massage', area: 'Spa', minutes: 60, price: 1100, text: 'Traditional Filipino healing massage with warm coconut oil.', image: hilot },
  { id: 'gel', name: 'Gel manicure', area: 'Nails', minutes: 45, price: 450, text: 'Shape, cuticle care and a long-wear gel colour.', image: nails },
]

export const staff: Staff[] = [
  { id: 'joy', name: 'Ate Joy', role: 'Senior stylist', areas: ['Hair'], off: [1] },
  { id: 'marco', name: 'Marco', role: 'Stylist & colourist', areas: ['Hair'], off: [3] },
  { id: 'liza', name: 'Liza', role: 'Spa therapist', areas: ['Spa'], off: [2] },
  { id: 'carmi', name: 'Carmi', role: 'Nail technician', areas: ['Nails', 'Spa'], off: [4] },
]

/** Open 10:00–19:00, closed Mondays. Slots every 30 minutes. */
export const OPEN = 10 * 60
export const CLOSE = 19 * 60
export const CLOSED_WEEKDAY = 1

export const toLabel = (min: number) => {
  const h = Math.floor(min / 60)
  const m = min % 60
  const ampm = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`
}

/** Deterministic "already booked" slots so the grid looks real and stays stable. */
export function isTaken(dateKey: string, staffId: string, start: number) {
  let h = 0
  for (const ch of `${dateKey}|${staffId}|${start}`) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return h % 5 === 0
}

export const dateKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
