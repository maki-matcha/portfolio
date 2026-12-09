// Convert images to WebP: node scripts/to-webp.mjs <outDir> <maxWidth> <quality> <file...>
// Output name = input basename (lowercased, spaces → dashes) with .webp
import sharp from 'sharp'
import path from 'node:path'
import fs from 'node:fs'

const [outDir, maxW = '1600', q = '80', ...files] = process.argv.slice(2)
fs.mkdirSync(outDir, { recursive: true })
for (const f of files) {
  const name = path.basename(f).replace(/\.[^.]+$/, '').toLowerCase().replace(/\s+/g, '-') + '.webp'
  const out = path.join(outDir, name)
  const info = await sharp(f).rotate().resize({ width: Number(maxW), withoutEnlargement: true }).webp({ quality: Number(q) }).toFile(out)
  console.log(out, `${info.width}x${info.height}`, `${Math.round(info.size / 1024)}KB`)
}
