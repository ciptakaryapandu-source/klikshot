// Membuat ikon PWA (PNG) dari favicon.svg. Jalankan: node scripts/icons.mjs
import sharp from 'sharp'
import { readFileSync } from 'node:fs'

const svg = readFileSync(new URL('../public/favicon.svg', import.meta.url))
// Versi "maskable": logo diperkecil di tengah latar penuh agar aman dipotong launcher.
const inner = svg.toString().replace('<rect width="64" height="64" rx="16" fill="#14532d"/>', '')
const maskable = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#14532d"/><g transform="translate(12.8 12.8) scale(0.6)">${inner.replace(/^<svg[^>]*>|<\/svg>\s*$/g, '')}</g></svg>`,
)
const out = (name) => new URL(`../public/${name}`, import.meta.url).pathname
await sharp(svg, { density: 600 }).resize(192, 192).png().toFile(out('pwa-192.png'))
await sharp(svg, { density: 600 }).resize(512, 512).png().toFile(out('pwa-512.png'))
await sharp(svg, { density: 600 }).resize(180, 180).flatten({ background: '#14532d' }).png().toFile(out('apple-touch-icon.png'))
await sharp(maskable, { density: 600 }).resize(512, 512).png().toFile(out('pwa-maskable-512.png'))
console.log('ikon dibuat')
