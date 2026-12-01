import { useState } from 'react'
import { BarChart3, CloudOff, MapPinned, Share2 } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useOnline } from '../hooks/useOnline'
import { Logo } from '../components/Logo'
import { GoogleIcon } from '../components/GoogleIcon'

const FEATURES = [
  { icon: CloudOff, title: 'Tetap jalan tanpa sinyal', text: 'Catat temuan di hutan atau laut, tersinkron otomatis saat online.' },
  { icon: MapPinned, title: 'Peta temuan', text: 'Lihat titik penemuan flora & fauna dari semua pengunjung.' },
  { icon: BarChart3, title: 'Dasbor tren populasi', text: 'Pantau jenis yang paling sering dijumpai dari waktu ke waktu.' },
  { icon: Share2, title: 'Bagikan temuanmu', text: 'Kirim kartu temuan ke WhatsApp, Instagram, Facebook, dan X.' },
]

export default function LoginPage() {
  const { signIn } = useAuth()
  const online = useOnline()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSignIn() {
    setBusy(true)
    setError(null)
    try {
      await signIn()
    } catch (e) {
      console.error('Login gagal', e)
      const code = (e as { code?: string }).code
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        setError('Gagal masuk dengan Google. Periksa koneksi lalu coba lagi.')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-dvh bg-forest-900 text-white">
      <div className="relative overflow-hidden">
        <svg className="absolute -top-10 -right-24 size-96 text-forest-700/60" viewBox="0 0 200 200" aria-hidden>
          <path fill="currentColor" d="M100 10c40 30 70 70 60 120-6 30-30 55-60 60-30-5-54-30-60-60C30 80 60 40 100 10Z" />
          <path stroke="#0f3d22" strokeWidth="3" fill="none" d="M100 30v160M100 80l-30-20M100 110l35-25M100 140l-30-20" />
        </svg>
        <div className="relative mx-auto flex max-w-xl flex-col gap-6 px-6 pt-16 pb-10">
          <div className="flex items-center gap-3">
            <Logo className="size-12" />
            <span className="font-display text-3xl font-bold">Klikshot</span>
          </div>
          <h1 className="font-display text-4xl leading-tight font-bold sm:text-5xl">
            Potret alam, <span className="text-forest-300 italic">kenali</span> setiap temuanmu.
          </h1>
          <p className="max-w-md text-forest-100">
            Jurnal lapangan digital untuk pengunjung wisata. Ambil foto flora & fauna, pilih jenisnya, dan klasifikasi Kingdom hingga Genus
            langsung terisi otomatis.
          </p>
          <button
            type="button"
            onClick={onSignIn}
            disabled={busy || !online}
            className="flex w-full items-center justify-center gap-3 rounded-2xl bg-white px-5 py-4 font-semibold text-ink-900 shadow-lg transition hover:bg-sand-50 active:scale-[0.99] disabled:opacity-60 sm:w-auto sm:self-start"
          >
            <GoogleIcon />
            {busy ? 'Menghubungkan…' : 'Daftar / Masuk dengan Google'}
          </button>
          {!online && <p className="text-sm text-amber-200">Anda sedang offline. Login pertama kali membutuhkan koneksi internet.</p>}
          {error && (
            <p role="alert" className="text-sm text-red-200">
              {error}
            </p>
          )}
        </div>
      </div>
      <ul className="mx-auto grid max-w-xl grid-cols-1 gap-3 px-6 pb-14 sm:grid-cols-2">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <li key={title} className="rounded-2xl bg-forest-800/70 p-4 ring-1 ring-white/10">
            <Icon className="mb-2 size-5 text-forest-300" aria-hidden />
            <p className="font-semibold">{title}</p>
            <p className="text-sm text-forest-100/80">{text}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
