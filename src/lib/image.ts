import type { GeoPoint } from './types'

async function decode(file: Blob): Promise<{ source: CanvasImageSource; width: number; height: number; close: () => void }> {
  if ('createImageBitmap' in window) {
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' })
      return { source: bmp, width: bmp.width, height: bmp.height, close: () => bmp.close() }
    } catch {
      /* lanjut ke fallback <img> */
    }
  }
  const url = URL.createObjectURL(file)
  const img = new Image()
  img.decoding = 'async'
  img.src = url
  await img.decode()
  return { source: img, width: img.naturalWidth, height: img.naturalHeight, close: () => URL.revokeObjectURL(url) }
}

function render(source: CanvasImageSource, w: number, h: number, maxSide: number): HTMLCanvasElement {
  const scale = Math.min(1, maxSide / Math.max(w, h))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(w * scale)
  canvas.height = Math.round(h * scale)
  const ctx = canvas.getContext('2d')!
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height)
  return canvas
}

/** Kompres JPEG hingga panjang data URL di bawah maxChars (batas dokumen Firestore 1 MiB). */
function toJpeg(canvas: HTMLCanvasElement, maxChars: number, startQuality: number): string {
  let q = startQuality
  let url = canvas.toDataURL('image/jpeg', q)
  while (url.length > maxChars && q > 0.35) {
    q -= 0.1
    url = canvas.toDataURL('image/jpeg', q)
  }
  return url
}

export interface ProcessedPhoto {
  photo: string
  thumbnail: string
}

export async function processPhoto(file: Blob): Promise<ProcessedPhoto> {
  const img = await decode(file)
  try {
    let side = 1280
    let photo = toJpeg(render(img.source, img.width, img.height, side), 700_000, 0.82)
    while (photo.length > 700_000 && side > 640) {
      side -= 240
      photo = toJpeg(render(img.source, img.width, img.height, side), 700_000, 0.75)
    }
    const thumbnail = toJpeg(render(img.source, img.width, img.height, 360), 60_000, 0.72)
    return { photo, thumbnail }
  } finally {
    img.close()
  }
}

export interface ExifInfo {
  location?: GeoPoint
  takenAt?: Date
}

/** Baca lokasi GPS & waktu pengambilan dari EXIF foto galeri (jika ada). */
export async function readExif(file: Blob): Promise<ExifInfo> {
  try {
    const { default: exifr } = await import('exifr')
    const data = await exifr.parse(file, { gps: true, pick: ['DateTimeOriginal', 'CreateDate', 'latitude', 'longitude'] })
    if (!data) return {}
    const info: ExifInfo = {}
    if (typeof data.latitude === 'number' && typeof data.longitude === 'number') {
      info.location = { lat: data.latitude, lng: data.longitude, accuracy: null }
    }
    const t = data.DateTimeOriginal ?? data.CreateDate
    if (t instanceof Date && !Number.isNaN(t.getTime())) info.takenAt = t
    return info
  } catch {
    return {}
  }
}

export function dataUrlToFile(dataUrl: string, name: string): File {
  const [head, body] = dataUrl.split(',')
  const mime = /data:([^;]+)/.exec(head)?.[1] ?? 'image/jpeg'
  const bin = atob(body)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return new File([bytes], name, { type: mime })
}
