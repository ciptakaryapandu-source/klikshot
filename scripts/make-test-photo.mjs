// Membuat foto uji (JPEG 1600×1200) untuk tes end-to-end.
import sharp from 'sharp'
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe9d6"/><stop offset="1" stop-color="#3f7d4f"/></linearGradient>
    <radialGradient id="sun" cx="0.8" cy="0.2" r="0.4"><stop offset="0" stop-color="#fff7d6" stop-opacity="0.9"/><stop offset="1" stop-color="#fff7d6" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1600" height="1200" fill="url(#sky)"/>
  <rect width="1600" height="1200" fill="url(#sun)"/>
  <path d="M0 900 Q400 760 800 880 T1600 820 V1200 H0Z" fill="#2c5e3a"/>
  <path d="M0 1000 Q500 900 900 1010 T1600 980 V1200 H0Z" fill="#1d4429"/>
  <g transform="translate(820 600)">
    <ellipse cx="0" cy="40" rx="360" ry="120" fill="#6b5b3e"/>
    <ellipse cx="-330" cy="10" rx="120" ry="70" fill="#7a6847"/>
    <circle cx="-370" cy="-5" r="10" fill="#1c1c1c"/>
    <path d="M330 40 Q560 60 700 -20 Q560 100 330 90Z" fill="#6b5b3e"/>
    <rect x="-220" y="120" width="44" height="120" rx="20" fill="#5c4d33"/>
    <rect x="160" y="120" width="44" height="120" rx="20" fill="#5c4d33"/>
    <path d="M-440 15 l-40 -10 l40 18z" fill="#e0b25a"/>
  </g>
</svg>`
await sharp(Buffer.from(svg)).jpeg({ quality: 88 }).toFile(new URL('../e2e/fixtures/komodo.jpg', import.meta.url).pathname)
console.log('foto uji dibuat')
