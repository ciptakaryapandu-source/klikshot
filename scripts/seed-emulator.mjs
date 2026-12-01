// Mengisi Firestore Emulator dengan data contoh dari beberapa pengunjung (12 bulan terakhir).
// HANYA untuk emulator lokal: memakai header "Bearer owner" yang melewati security rules.
// Jalankan: npm run emulators (terminal lain) lalu npm run seed:emulator
import sharp from 'sharp'
import { SPECIES } from '../src/data/species.ts'

const HOST = process.env.FIRESTORE_EMULATOR_HOST ?? '127.0.0.1:8080'
const PROJECT = 'demo-klikshot'
const BASE = `http://${HOST}/v1/projects/${PROJECT}/databases/(default)/documents`

const byId = Object.fromEntries(SPECIES.map((s) => [s.id, s]))

const SPOTS = [
  { name: 'TN Komodo, Pulau Rinca', lat: -8.65, lng: 119.72, cat: 'savana', species: ['komodo', 'rusa-timor', 'kakatua-jambul-kuning', 'monyet-ekor-panjang'] },
  { name: 'TN Komodo, Pink Beach', lat: -8.598, lng: 119.517, cat: 'laut', species: ['pari-manta', 'penyu-hijau', 'ikan-badut'] },
  { name: 'TN Gunung Gede Pangrango, Alun-alun Suryakencana', lat: -6.785, lng: 106.99, cat: 'gunung', species: ['edelweis-jawa', 'cantigi-gunung', 'elang-jawa', 'puyuh-gonggong-jawa'] },
  { name: 'TN Gunung Gede Pangrango, Curug Cibeureum', lat: -6.745, lng: 106.99, cat: 'hutan', species: ['surili', 'owa-jawa', 'lutung-jawa', 'luntur-jawa', 'kodok-merah', 'katak-tanduk-jawa', 'rasamala', 'puspa', 'paku-tiang', 'paku-sarang-burung'] },
  { name: 'TN Gunung Gede Pangrango, Bodogol', lat: -6.775, lng: 106.86, cat: 'hutan', species: ['kukang-jawa', 'jelarang-hitam', 'kijang', 'saninten', 'jamuju', 'takur-bututut'] },
  { name: 'Kebun Raya Bogor', lat: -6.5976, lng: 106.7996, cat: 'kebun-raya', species: ['bunga-bangkai', 'anggrek-bulan', 'teratai', 'kalong-besar', 'beringin', 'pakis-haji'] },
  { name: 'TN Tanjung Puting', lat: -2.75, lng: 111.95, cat: 'hutan', species: ['orangutan-kalimantan', 'bekantan', 'ulin', 'meranti-merah', 'rangkong-badak', 'kantong-semar'] },
  { name: 'TN Bunaken', lat: 1.62, lng: 124.76, cat: 'laut', species: ['ikan-badut', 'bintang-laut-biru', 'penyu-hijau', 'lamun-tropika'] },
  { name: 'TN Bali Barat', lat: -8.13, lng: 114.47, cat: 'mangrove', species: ['jalak-bali', 'bakau-minyak', 'kuntul-kecil', 'biawak-air'] },
  { name: 'TN Way Kambas', lat: -4.93, lng: 105.78, cat: 'hutan', species: ['gajah-sumatera', 'rangkong-badak', 'merak-hijau'] },
  { name: 'Raja Ampat, Arborek', lat: -0.56, lng: 130.52, cat: 'laut', species: ['pari-manta', 'ikan-badut', 'cendrawasih-kuning-besar', 'hiu-paus'] },
  { name: 'Pantai Kuta', lat: -8.718, lng: 115.168, cat: 'pantai', species: ['kelapa', 'cemara-laut', 'pandan-laut', 'kamboja', 'kembang-sepatu'] },
  { name: 'Cagar Alam Tangkoko', lat: 1.55, lng: 125.15, cat: 'hutan', species: ['tarsius', 'maleo', 'babirusa', 'anoa-dataran-rendah'] },
  { name: 'Danau Toba, Parapat', lat: 2.66, lng: 98.93, cat: 'perairan-tawar', species: ['kuntul-kecil', 'teratai', 'bambu-betung', 'katak-terbang'] },
  { name: 'Bukit Lawang', lat: 3.55, lng: 98.12, cat: 'hutan', species: ['orangutan-sumatera', 'padma-raksasa', 'kupu-kupu-raja-helena', 'ngengat-atlas', 'rotan-manau'] },
]

const USERS = [
  ['seed-rina', 'rina.jelajah', 'Rina Wulandari'],
  ['seed-budi', 'budi_trip', 'Budi Santoso'],
  ['seed-sari', 'sari.alam', 'Sari Pratiwi'],
  ['seed-dimas', 'dimas.birder', 'Dimas Aditya'],
  ['seed-ayu', 'ayu_snorkel', 'Ayu Lestari'],
  ['seed-made', 'made.bali', 'I Made Wirawan'],
]

// RNG deterministik agar data contoh konsisten.
let seed = 42
const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296)
const pick = (arr) => arr[Math.floor(rnd() * arr.length)]

const thumbCache = new Map()
async function thumbnail(sp) {
  if (thumbCache.has(sp.id)) return thumbCache.get(sp.id)
  const fauna = sp.taxonomy.kingdom === 'Animalia'
  const [a, b] = fauna ? ['#f6a06b', '#7a2e0b'] : ['#6fd8b7', '#0b4d3c']
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="270">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
    <rect width="360" height="270" fill="url(#g)"/>
    <circle cx="300" cy="50" r="80" fill="#fff" opacity="0.12"/><circle cx="40" cy="250" r="110" fill="#000" opacity="0.10"/>
    <text x="24" y="228" font-family="serif" font-size="30" font-weight="700" fill="#fff">${sp.commonName.replace(/&/g, '&amp;')}</text>
    <text x="24" y="252" font-family="serif" font-style="italic" font-size="18" fill="#fff" opacity="0.85">${sp.scientificName}</text>
  </svg>`
  const buf = await sharp(Buffer.from(svg)).jpeg({ quality: 70 }).toBuffer()
  const url = `data:image/jpeg;base64,${buf.toString('base64')}`
  thumbCache.set(sp.id, url)
  return url
}

const str = (v) => ({ stringValue: v })
const ts = (d) => ({ timestampValue: d.toISOString() })
const map = (o) => ({ mapValue: { fields: o } })

async function commit(writes) {
  for (let i = 0; i < writes.length; i += 200) {
    const res = await fetch(`${BASE}:commit`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer owner' },
      body: JSON.stringify({ writes: writes.slice(i, i + 200) }),
    })
    if (!res.ok) throw new Error(`${res.status} ${await res.text()}`)
  }
}

const docName = (path) => `projects/${PROJECT}/databases/(default)/documents/${path}`
const writes = []

for (const [uid, username, name] of USERS) {
  writes.push({ update: { name: docName(`usernames/${username}`), fields: { uid: str(uid), createdAt: ts(new Date('2025-11-01')) } } })
  writes.push({
    update: {
      name: docName(`users/${uid}`),
      fields: { uid: str(uid), username: str(username), displayName: str(name), email: str(`${username}@example.com`), photoURL: { nullValue: null }, createdAt: ts(new Date('2025-11-01')) },
    },
  })
}

const now = new Date()
const DAY = 86400000
let n = 0
for (let i = 0; i < 160; i++) {
  // Kunjungan lebih ramai menjelang akhir periode (musim liburan) → tren naik.
  const daysAgo = Math.floor(Math.pow(rnd(), 1.6) * 360)
  const when = new Date(now.getTime() - daysAgo * DAY - Math.floor(rnd() * 10) * 3600000)
  const spot = pick(SPOTS)
  const sp = byId[pick(spot.species)]
  const [uid, username] = pick(USERS)
  const herd = ['rusa-timor', 'monyet-ekor-panjang', 'ikan-badut', 'kuntul-kecil', 'kalong-besar', 'bekantan', 'kelapa', 'bakau-minyak', 'lamun-tropika', 'cemara-laut']
  const count = herd.includes(sp.id) ? 2 + Math.floor(rnd() * 12) : 1 + Math.floor(rnd() * (sp.id === 'komodo' ? 4 : 2))
  const id = `seed-${String(i).padStart(3, '0')}`
  const taxonomy = Object.fromEntries(Object.entries(sp.taxonomy).map(([k, v]) => [k, str(v)]))
  writes.push({
    update: {
      name: docName(`observations/${id}`),
      fields: {
        userId: str(uid),
        username: str(username),
        userPhotoURL: { nullValue: null },
        speciesId: str(sp.id),
        commonName: str(sp.commonName),
        scientificName: str(sp.scientificName),
        kingdom: str(sp.taxonomy.kingdom),
        taxonomy: map(taxonomy),
        count: { integerValue: String(count) },
        thumbnail: str(await thumbnail(sp)),
        location: map({
          lat: { doubleValue: spot.lat + (rnd() - 0.5) * 0.06 },
          lng: { doubleValue: spot.lng + (rnd() - 0.5) * 0.06 },
          accuracy: { integerValue: String(5 + Math.floor(rnd() * 20)) },
        }),
        locationName: str(spot.name),
        locationCategory: str(spot.cat),
        notes: str(''),
        observedAt: ts(when),
        createdAt: ts(when),
      },
    },
  })
  writes.push({ update: { name: docName(`observationPhotos/${id}`), fields: { userId: str(uid), dataUrl: str(await thumbnail(sp)) } } })
  n++
}

await commit(writes)
console.log(`Seed selesai: ${USERS.length} pengguna, ${n} observasi.`)
