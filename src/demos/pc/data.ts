import gpu12 from '../../assets/demos/pc/gpu-12.webp'
import gpu16 from '../../assets/demos/pc/gpu-16.webp'
import cpuAm5 from '../../assets/demos/pc/cpu-am5.webp'
import cpuLga from '../../assets/demos/pc/cpu-lga.webp'
import moboAm5 from '../../assets/demos/pc/mobo-am5.webp'
import moboLga from '../../assets/demos/pc/mobo-lga.webp'
import ram from '../../assets/demos/pc/ram.webp'
import ssd from '../../assets/demos/pc/ssd.webp'
import psu from '../../assets/demos/pc/psu.webp'
import pcCase from '../../assets/demos/pc/case.webp'
import aio from '../../assets/demos/pc/aio.webp'
import fans from '../../assets/demos/pc/fans.webp'
import monitor from '../../assets/demos/pc/monitor.webp'
import keyboard from '../../assets/demos/pc/keyboard.webp'
import mouse from '../../assets/demos/pc/mouse.webp'

export type Category = 'GPU' | 'CPU' | 'Motherboard' | 'Memory' | 'Storage' | 'Power' | 'Case' | 'Cooling' | 'Monitor' | 'Peripheral'
export type Socket = 'AM5' | 'LGA1700'

export type Part = {
  id: string
  name: string
  cat: Category
  price: number
  image: string
  alt: string
  specs: string[]
  stock: number
  /** Estimated power draw under load (W). */
  watts?: number
  socket?: Socket
  /** For power supplies: rated output (W). */
  output?: number
  tag?: string
}

export const parts: Part[] = [
  { id: 'pp-01', name: 'RTX 4070 Super 12 GB, triple-fan', cat: 'GPU', price: 38950, image: gpu12, alt: 'Black triple-fan graphics card', specs: ['12 GB GDDR6X', '1440p high refresh', '3× DP · 1× HDMI'], stock: 6, watts: 220, tag: 'Bestseller' },
  { id: 'pp-02', name: 'RX 7800 XT 16 GB, triple-fan', cat: 'GPU', price: 31500, image: gpu16, alt: 'Triple-fan graphics card with gold accents', specs: ['16 GB GDDR6', '1440p ultra', '2× DP · 2× HDMI'], stock: 3, watts: 263 },
  { id: 'pp-03', name: 'Ryzen 7 7700, 8-core', cat: 'CPU', price: 17450, image: cpuAm5, alt: 'Processor held with tweezers', specs: ['AM5', '8 cores / 16 threads', 'Cooler in box'], stock: 9, watts: 90, socket: 'AM5' },
  { id: 'pp-04', name: 'Core i5-14400F, 10-core', cat: 'CPU', price: 9850, image: cpuLga, alt: 'Processor seated in a motherboard socket', specs: ['LGA1700', '10 cores / 16 threads', 'Cooler in box'], stock: 12, watts: 120, socket: 'LGA1700', tag: 'Best value' },
  { id: 'pp-05', name: 'B650 ATX motherboard, Wi-Fi 6E', cat: 'Motherboard', price: 11250, image: moboAm5, alt: 'ATX gaming motherboard on a white surface', specs: ['AM5', 'DDR5', '2× M.2'], stock: 5, watts: 45, socket: 'AM5' },
  { id: 'pp-06', name: 'B760M micro-ATX motherboard', cat: 'Motherboard', price: 7450, image: moboLga, alt: 'Motherboard with a processor installed', specs: ['LGA1700', 'DDR5', '2× M.2'], stock: 7, watts: 40, socket: 'LGA1700' },
  { id: 'pp-07', name: '32 GB DDR5-6000 kit (2 × 16 GB)', cat: 'Memory', price: 6250, image: ram, alt: 'Close-up of a memory stick', specs: ['DDR5-6000', 'CL30', 'XMP / EXPO'], stock: 20, watts: 10 },
  { id: 'pp-08', name: '1 TB SSD, 2.5″ SATA', cat: 'Storage', price: 3350, image: ssd, alt: 'A 2.5-inch SSD beside a lit keyboard', specs: ['Up to 560 MB/s', '5-year warranty'], stock: 15, watts: 5 },
  { id: 'pp-09', name: '750 W 80+ Gold PSU, fully modular', cat: 'Power', price: 5890, image: psu, alt: 'Black power supply with cables on a yellow background', specs: ['750 W', '80+ Gold', '10-year warranty'], stock: 8, output: 750 },
  { id: 'pp-10', name: 'Compact case, walnut front', cat: 'Case', price: 6800, image: pcCase, alt: 'Small PC case with a wooden front panel', specs: ['Micro-ATX / ATX', 'Glass side', '3 fans included'], stock: 4, watts: 6, tag: 'New' },
  { id: 'pp-11', name: '360 mm liquid cooler, white', cat: 'Cooling', price: 7950, image: aio, alt: 'White liquid cooler with three fans', specs: ['AM5 + LGA1700', 'ARGB', '6-year warranty'], stock: 6, watts: 12 },
  { id: 'pp-12', name: '120 mm ARGB fans, 3-pack', cat: 'Cooling', price: 2150, image: fans, alt: 'Three white case fans', specs: ['Daisy-chain', 'Hub included'], stock: 18, watts: 6 },
  { id: 'pp-13', name: '27″ 1440p 165 Hz IPS monitor', cat: 'Monitor', price: 14990, image: monitor, alt: 'Monitor on a wooden desk', specs: ['2560 × 1440', '165 Hz', '1 ms'], stock: 5 },
  { id: 'pp-14', name: '75% mechanical keyboard, hot-swap', cat: 'Peripheral', price: 4250, image: keyboard, alt: 'Mechanical keyboard with grey keycaps', specs: ['Hot-swap', 'Wired + 2.4 GHz'], stock: 11 },
  { id: 'pp-15', name: 'Lightweight gaming mouse, 59 g', cat: 'Peripheral', price: 1890, image: mouse, alt: 'Black honeycomb gaming mouse on a mouse pad', specs: ['59 g', '26K DPI sensor'], stock: 14 },
]

export const shelves: { id: string; label: string; cats: Category[] }[] = [
  { id: 'all', label: 'All', cats: [] },
  { id: 'gpu', label: 'Graphics cards', cats: ['GPU'] },
  { id: 'cpu', label: 'Processors', cats: ['CPU'] },
  { id: 'mobo', label: 'Motherboards', cats: ['Motherboard'] },
  { id: 'mem', label: 'Memory & storage', cats: ['Memory', 'Storage'] },
  { id: 'pwr', label: 'Power & cooling', cats: ['Power', 'Cooling', 'Case'] },
  { id: 'gear', label: 'Monitors & gear', cats: ['Monitor', 'Peripheral'] },
]

/** Featured order, then price, with id as a stable tie-breaker. */
export function sortParts(list: Part[], sort: string) {
  const byId = (a: Part, b: Part) => a.id.localeCompare(b.id)
  const copy = [...list]
  if (sort === 'price-asc') return copy.sort((a, b) => a.price - b.price || byId(a, b))
  if (sort === 'price-desc') return copy.sort((a, b) => b.price - a.price || byId(a, b))
  return copy.sort((a, b) => Number(!!b.tag) - Number(!!a.tag) || byId(a, b))
}

/** Build planner slots. */
export const slots: { cat: Category; label: string; required: boolean }[] = [
  { cat: 'CPU', label: 'Processor', required: true },
  { cat: 'Motherboard', label: 'Motherboard', required: true },
  { cat: 'Memory', label: 'Memory', required: true },
  { cat: 'Storage', label: 'Storage', required: true },
  { cat: 'GPU', label: 'Graphics card', required: true },
  { cat: 'Cooling', label: 'Cooling (optional)', required: false },
  { cat: 'Power', label: 'Power supply', required: true },
  { cat: 'Case', label: 'Case', required: true },
]

export const presets: { label: string; ids: string[] }[] = [
  { label: '1440p gaming (AM5)', ids: ['pp-03', 'pp-05', 'pp-07', 'pp-08', 'pp-01', 'pp-11', 'pp-09', 'pp-10'] },
  { label: 'Value build (Intel)', ids: ['pp-04', 'pp-06', 'pp-07', 'pp-08', 'pp-02', 'pp-09', 'pp-10'] },
]

export const SHIPPING = { pickup: 0, metro: 250, province: 450 } as const
export const FREE_ASSEMBLY_OVER = 50000
