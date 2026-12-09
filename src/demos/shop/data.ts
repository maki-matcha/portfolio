import baskets from '../../assets/demos/shop/baskets.webp'
import wicker from '../../assets/demos/shop/wicker.webp'
import bilao from '../../assets/demos/shop/gray-bowls.webp'
import clayVases from '../../assets/demos/shop/clay-vases.webp'
import vessels from '../../assets/demos/shop/neutral-vases.webp'
import cushion from '../../assets/demos/shop/cushion.webp'
import stripe from '../../assets/demos/shop/striped-pillow.webp'
import mat from '../../assets/demos/shop/woven-texture.webp'
import jar from '../../assets/demos/shop/white-vase.webp'

export type Category = 'Baskets' | 'Wall & decor' | 'Textiles' | 'Tableware'

export type Product = {
  id: string
  name: string
  category: Category
  price: number
  image: string
  alt: string
  maker: string
  material: string
  size: string
  description: string
  /** Lower = earlier in "Featured" sort. */
  rank: number
  tag?: 'Bestseller' | 'New'
}

/** Mock catalogue (fictional makers and prices). */
export const products: Product[] = [
  { id: 'hb-01', name: 'Tiklis Market Basket', category: 'Baskets', price: 1450, image: baskets, alt: 'Rows of woven rattan baskets', maker: 'Weavers of Iloilo', material: 'Rattan', size: '38 × 30 × 32 cm', description: 'A sturdy everyday basket for market runs, laundry or blankets. Hand-woven in a tight twill that keeps its shape for years.', rank: 1, tag: 'Bestseller' },
  { id: 'hb-02', name: 'Nito Storage Trio', category: 'Baskets', price: 2800, image: wicker, alt: 'Woven baskets of different sizes on a white floor', maker: 'Antique weaving co-op', material: 'Nito vine & bamboo', size: 'S / M / L nesting', description: 'Three nesting baskets with lids for shelves and closets. Nito vine gives a dark, glossy finish that deepens with age.', rank: 3 },
  { id: 'hb-03', name: 'Bilao Wall Trio', category: 'Wall & decor', price: 1950, image: bilao, alt: 'Round woven trays with patterns hung on a wall', maker: 'Pampanga craftsmen', material: 'Bamboo & buri', size: '30, 40 and 50 cm across', description: 'Patterned winnowing trays made to hang. A warm, textured statement for a blank wall above a sofa or bed.', rank: 2, tag: 'Bestseller' },
  { id: 'hb-04', name: 'Paso Clay Vases', category: 'Wall & decor', price: 1250, image: clayVases, alt: 'Three cream clay vases on a plinth', maker: 'Vigan potters', material: 'Hand-thrown clay', size: '18–26 cm tall, set of 3', description: 'Three soft-cream vases with hand-pressed texture. Lovely empty, or with a few dried stems.', rank: 5 },
  { id: 'hb-05', name: 'Banga Vessel Collection', category: 'Wall & decor', price: 3600, image: vessels, alt: 'A row of neutral ceramic vases on a wooden shelf', maker: 'Vigan potters', material: 'Stoneware, mixed glazes', size: 'Set of 6, 12–30 cm', description: 'A curated set of six vessels in neutral glazes, made to be grouped on a console or shelf.', rank: 7, tag: 'New' },
  { id: 'hb-06', name: 'Abaca Cushion Cover', category: 'Textiles', price: 890, image: cushion, alt: 'Close-up of a textured olive cushion', maker: 'Bicol abaca weavers', material: 'Abaca & cotton', size: '45 × 45 cm', description: 'A nubby, hard-wearing cover in a natural olive dye. Hidden zip; insert sold separately.', rank: 4 },
  { id: 'hb-07', name: 'Inabel Stripe Pillow', category: 'Textiles', price: 1150, image: stripe, alt: 'Blue and white striped pillow', maker: 'Ilocos inabel loom', material: 'Hand-loomed cotton', size: '50 × 30 cm', description: 'Crisp indigo stripes woven on a traditional pedal loom. Includes a feather-free insert.', rank: 6, tag: 'New' },
  { id: 'hb-08', name: 'Buri Table Mats (4)', category: 'Tableware', price: 980, image: mat, alt: 'Close-up of a tightly woven natural fibre mat', maker: 'Quezon buri weavers', material: 'Buri palm', size: '35 × 45 cm, set of 4', description: 'Tightly woven placemats that wipe clean. Natural colour goes with every plate.', rank: 8 },
  { id: 'hb-09', name: 'Puti Stoneware Jar', category: 'Tableware', price: 1250, image: jar, alt: 'Plain white stoneware jar with a plant beside it', maker: 'Vigan potters', material: 'Matte stoneware', size: '24 cm tall', description: 'A quiet, matte white jar for rice, utensils or a single branch.', rank: 9 },
]

export const categories: Category[] = ['Baskets', 'Wall & decor', 'Textiles', 'Tableware']

export const priceBands = [
  { id: 'all', label: 'Any price', test: () => true },
  { id: 'u1000', label: 'Under ₱1,000', test: (p: number) => p < 1000 },
  { id: '1000-2500', label: '₱1,000 – ₱2,500', test: (p: number) => p >= 1000 && p <= 2500 },
  { id: 'o2500', label: 'Over ₱2,500', test: (p: number) => p > 2500 },
] as const

export type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'name'

/** Every sort ends with the product id as a stable tie-breaker, so equal prices never shuffle. */
export function sortProducts(list: Product[], key: SortKey) {
  const byId = (a: Product, b: Product) => a.id.localeCompare(b.id)
  const cmp: Record<SortKey, (a: Product, b: Product) => number> = {
    featured: (a, b) => a.rank - b.rank || byId(a, b),
    'price-asc': (a, b) => a.price - b.price || byId(a, b),
    'price-desc': (a, b) => b.price - a.price || byId(a, b),
    name: (a, b) => a.name.localeCompare(b.name) || byId(a, b),
  }
  return [...list].sort(cmp[key])
}

export const SHIPPING_FLAT = 150
export const FREE_SHIPPING_OVER = 3000
