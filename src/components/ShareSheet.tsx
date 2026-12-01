import { useEffect, useRef, useState } from 'react'
import { Copy, Download, Loader2, Share2, X } from 'lucide-react'
import { createShareCard, shareLinks, shareText } from '../lib/share'
import { APP_URL } from '../config'
import type { Observation } from '../lib/types'
import { useToast } from './Toast'
import { useOnline } from '../hooks/useOnline'

const SOCIAL = [
  { key: 'whatsapp', label: 'WhatsApp', bg: '#25D366', path: 'M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.3-.5 0-1 .3-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9 0-1.4.7-2 1-2.3.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l2 .9c.3.2.5.2.5.4.1.1.1.7-.1 1.3Z' },
  { key: 'facebook', label: 'Facebook', bg: '#1877F2', path: 'M14 8.5V6.8c0-.8.2-1.3 1.4-1.3H17V2.6c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2H8.2v3.3h2.6V22H14v-10.2h2.6l.4-3.3H14Z' },
  { key: 'x', label: 'X', bg: '#0f1419', path: 'M17.8 3h3l-6.6 7.6L22 21h-6.1l-4.8-6.3L5.6 21h-3l7.1-8.1L2.3 3h6.2l4.3 5.7L17.8 3Zm-1 16.2h1.7L7.4 4.7H5.6l11.2 14.5Z' },
  { key: 'telegram', label: 'Telegram', bg: '#229ED9', path: 'M21.5 4.2 18.4 19c-.2 1-.8 1.3-1.7.8l-4.6-3.4-2.2 2.1c-.3.3-.5.5-1 .5l.3-4.7 8.6-7.8c.4-.3-.1-.5-.6-.2L6.6 13 2 11.6c-1-.3-1-1 .2-1.5l18-6.9c.8-.3 1.6.2 1.3 1Z' },
] as const

export function ShareSheet({ observation, photo, onClose }: { observation: Observation; photo: string; onClose: () => void }) {
  const toast = useToast()
  const online = useOnline()
  const [card, setCard] = useState<{ blob: Blob; url: string } | null>(null)
  const text = shareText(observation)
  const links = shareLinks(observation)
  const fileName = `klikshot-${observation.speciesId}.jpg`
  const obsRef = useRef(observation)
  obsRef.current = observation

  useEffect(() => {
    let url = ''
    createShareCard(obsRef.current, photo)
      .then((blob) => {
        url = URL.createObjectURL(blob)
        setCard({ blob, url })
      })
      .catch(() => toast.show('Gagal membuat kartu temuan.', 'error'))
    return () => {
      if (url) URL.revokeObjectURL(url)
    }
  }, [observation.id, photo, toast])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const file = card ? new File([card.blob], fileName, { type: 'image/jpeg' }) : null
  const canNativeShareFile = !!file && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })

  async function nativeShare() {
    try {
      if (canNativeShareFile && file) await navigator.share({ files: [file], title: observation.commonName, text: `${text}\n${APP_URL}` })
      else await navigator.share({ title: observation.commonName, text, url: APP_URL })
    } catch (e) {
      if ((e as Error).name !== 'AbortError') toast.show('Berbagi dibatalkan atau tidak didukung.', 'error')
    }
  }

  function downloadCard() {
    if (!card) return
    const a = document.createElement('a')
    a.href = card.url
    a.download = fileName
    a.click()
    toast.show('Gambar tersimpan. Unggah ke Instagram Story atau feed!', 'success')
  }

  async function copyText() {
    try {
      await navigator.clipboard.writeText(`${text}\n${APP_URL}`)
      toast.show('Teks disalin ke clipboard.', 'success')
    } catch {
      toast.show('Tidak dapat menyalin teks.', 'error')
    }
  }

  return (
    <div className="fixed inset-0 z-[3000] flex items-end justify-center bg-ink-900/50 sm:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-title"
        onClick={(e) => e.stopPropagation()}
        className="sheet-in max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 id="share-title" className="font-display text-xl font-bold">
            Bagikan temuan
          </h2>
          <button type="button" onClick={onClose} className="rounded-xl p-2 text-ink-500 hover:bg-sand-100" aria-label="Tutup">
            <X className="size-5" />
          </button>
        </div>

        <div className="mx-auto mb-4 aspect-[4/5] w-48 overflow-hidden rounded-2xl bg-sand-200 shadow-inner">
          {card ? (
            <img src={card.url} alt="Pratinjau kartu temuan" className="size-full object-cover" />
          ) : (
            <div className="flex size-full items-center justify-center">
              <Loader2 className="size-6 animate-spin text-ink-500" aria-label="Membuat kartu" />
            </div>
          )}
        </div>

        {!online && <p className="mb-3 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">Anda sedang offline — postingan akan terkirim setelah aplikasi media sosial tersambung.</p>}

        {'share' in navigator && (
          <button
            type="button"
            onClick={nativeShare}
            disabled={!card}
            className="mb-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-forest-800 px-4 py-3.5 font-semibold text-white hover:bg-forest-700 disabled:opacity-60"
          >
            <Share2 className="size-5" aria-hidden /> Bagikan ke aplikasi… (Instagram, WhatsApp, dll.)
          </button>
        )}

        <div className="grid grid-cols-4 gap-2">
          {SOCIAL.map((s) => (
            <a
              key={s.key}
              href={links[s.key]}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center gap-1.5 rounded-2xl p-2 text-xs font-semibold text-ink-700 hover:bg-sand-100"
            >
              <span className="flex size-12 items-center justify-center rounded-full text-white" style={{ background: s.bg }}>
                <svg viewBox="0 0 24 24" className="size-6" fill="currentColor" aria-hidden>
                  <path d={s.path} />
                </svg>
              </span>
              {s.label}
            </a>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" onClick={downloadCard} disabled={!card} className="flex items-center justify-center gap-2 rounded-2xl bg-sand-100 px-3 py-3 text-sm font-semibold hover:bg-sand-200 disabled:opacity-60">
            <Download className="size-4" aria-hidden /> Unduh gambar
          </button>
          <button type="button" onClick={copyText} className="flex items-center justify-center gap-2 rounded-2xl bg-sand-100 px-3 py-3 text-sm font-semibold hover:bg-sand-200">
            <Copy className="size-4" aria-hidden /> Salin teks
          </button>
        </div>
        <p className="mt-3 text-center text-xs text-ink-500">Koordinat GPS tidak ikut dibagikan untuk melindungi satwa & tumbuhan langka.</p>
      </div>
    </div>
  )
}
