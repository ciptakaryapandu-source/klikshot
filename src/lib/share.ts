import { APP_URL } from '../config'
import { locationCategoryLabel } from '../data/locationCategories'
import { formatShortDate } from './format'
import type { Observation } from './types'

export function shareText(o: Observation): string {
  const where = o.locationName || locationCategoryLabel(o.locationCategory)
  const tag = o.kingdom === 'Animalia' ? '#FaunaIndonesia' : '#FloraIndonesia'
  const count = o.count > 1 ? `${o.count} ekor/individu ` : ''
  return `Aku menemukan ${count}${o.commonName} (${o.scientificName}) di ${where}! 📸🌿 #Klikshot ${tag} #WisataAlam`
}

export function shareLinks(o: Observation) {
  const text = shareText(o)
  const url = APP_URL
  const enc = encodeURIComponent
  return {
    whatsapp: `https://wa.me/?text=${enc(`${text}\n${url}`)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}&quote=${enc(text)}`,
    x: `https://twitter.com/intent/tweet?text=${enc(text)}&url=${enc(url)}`,
    telegram: `https://t.me/share/url?url=${enc(url)}&text=${enc(text)}`,
  }
}

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text
  let t = text
  while (t.length > 1 && ctx.measureText(`${t}…`).width > maxWidth) t = t.slice(0, -1)
  return `${t}…`
}

/** Kartu temuan 1080×1350 (rasio feed Instagram) untuk dibagikan ke media sosial. */
export async function createShareCard(o: Observation, photo: string): Promise<Blob> {
  await document.fonts?.ready
  const W = 1080
  const H = 1350
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#0f3d22'
  ctx.fillRect(0, 0, W, H)

  const img = await loadImg(photo)
  const areaH = 980
  const scale = Math.max(W / img.width, areaH / img.height)
  const dw = img.width * scale
  const dh = img.height * scale
  ctx.drawImage(img, (W - dw) / 2, (areaH - dh) / 2, dw, dh)

  const grad = ctx.createLinearGradient(0, areaH - 320, 0, areaH)
  grad.addColorStop(0, 'rgba(15,61,34,0)')
  grad.addColorStop(1, 'rgba(15,61,34,1)')
  ctx.fillStyle = grad
  ctx.fillRect(0, areaH - 320, W, 320)

  // Label kingdom
  const chip = o.kingdom === 'Animalia' ? 'FAUNA' : 'FLORA'
  ctx.font = '700 30px "Plus Jakarta Sans", system-ui, sans-serif'
  const cw = ctx.measureText(chip).width + 48
  ctx.fillStyle = o.kingdom === 'Animalia' ? '#f47230' : '#00b894'
  ctx.beginPath()
  ctx.roundRect(64, 64, cw, 56, 28)
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.fillText(chip, 88, 103)

  ctx.fillStyle = '#ffffff'
  ctx.font = '700 84px Fraunces, Georgia, serif'
  ctx.fillText(fitText(ctx, o.commonName, W - 128), 64, 1010)
  ctx.font = 'italic 500 48px Fraunces, Georgia, serif'
  ctx.fillStyle = '#b2e4be'
  ctx.fillText(fitText(ctx, o.scientificName, W - 128), 64, 1078)

  ctx.font = '500 34px "Plus Jakarta Sans", system-ui, sans-serif'
  ctx.fillStyle = '#d8f2dd'
  const where = o.locationName ? `${o.locationName} · ${locationCategoryLabel(o.locationCategory)}` : locationCategoryLabel(o.locationCategory)
  ctx.fillText(fitText(ctx, `📍 ${where}`, W - 128), 64, 1150)
  ctx.fillText(fitText(ctx, `📅 ${formatShortDate(o.observedAt)}  ·  ${o.taxonomy.family}`, W - 128), 64, 1202)

  ctx.strokeStyle = 'rgba(255,255,255,0.15)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(64, 1242)
  ctx.lineTo(W - 64, 1242)
  ctx.stroke()

  ctx.font = '700 36px "Plus Jakarta Sans", system-ui, sans-serif'
  ctx.fillStyle = '#ffffff'
  ctx.fillText(`@${o.username}`, 64, 1298)
  ctx.textAlign = 'right'
  ctx.font = '700 40px Fraunces, Georgia, serif'
  ctx.fillText('Klikshot', W - 64, 1298)

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Gagal membuat gambar'))), 'image/jpeg', 0.9))
}
