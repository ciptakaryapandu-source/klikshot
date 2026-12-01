import { useEffect, useState, type FormEvent } from 'react'
import { doc, getDoc } from 'firebase/firestore'
import { AtSign, Check, Loader2, X } from 'lucide-react'
import { db } from '../firebase'
import { normalizeUsername, useAuth, USERNAME_RE } from '../hooks/useAuth'
import { Avatar } from '../components/Avatar'

function suggest(name: string | null, email: string | null): string {
  const base = (name || email?.split('@')[0] || 'penjelajah')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 16)
  return base.length >= 3 ? base : `penjelajah_${base}`
}

type Availability = 'idle' | 'checking' | 'available' | 'taken' | 'invalid'

export default function OnboardingPage() {
  const { state, registerUsername, signOut } = useAuth()
  const user = state.status === 'needsProfile' ? state.user : null
  const [value, setValue] = useState(() => suggest(user?.displayName ?? null, user?.email ?? null))
  const [avail, setAvail] = useState<Availability>('idle')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const username = normalizeUsername(value)

  useEffect(() => {
    if (!USERNAME_RE.test(username)) {
      setAvail('invalid')
      return
    }
    setAvail('checking')
    let cancelled = false
    const t = setTimeout(async () => {
      try {
        const snap = await getDoc(doc(db, 'usernames', username))
        if (!cancelled) setAvail(snap.exists() && snap.data().uid !== user?.uid ? 'taken' : 'available')
      } catch {
        if (!cancelled) setAvail('idle')
      }
    }, 350)
    return () => {
      cancelled = true
      clearTimeout(t)
    }
  }, [username, user?.uid])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await registerUsername(username)
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 px-6 py-10">
      <div className="flex items-center gap-3">
        <Avatar name={user?.displayName ?? ''} src={user?.photoURL ?? null} size="lg" />
        <div>
          <p className="text-sm text-ink-500">Halo,</p>
          <p className="font-semibold">{user?.displayName || user?.email}</p>
        </div>
      </div>
      <div>
        <h1 className="font-display text-3xl font-bold text-forest-900">Pilih username kamu</h1>
        <p className="mt-2 text-ink-700">Username tampil pada setiap temuanmu di peta komunitas dan saat dibagikan ke media sosial.</p>
      </div>
      <form onSubmit={onSubmit} className="flex flex-col gap-3">
        <label htmlFor="username" className="text-sm font-semibold text-ink-700">
          Username
        </label>
        <div className="flex items-center gap-2 rounded-2xl border border-sand-300 bg-white px-4 focus-within:border-forest-600 focus-within:ring-2 focus-within:ring-forest-200">
          <AtSign className="size-4 text-ink-500" aria-hidden />
          <input
            id="username"
            name="username"
            value={value}
            onChange={(e) => setValue(e.target.value.toLowerCase())}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={20}
            className="h-12 flex-1 bg-transparent outline-none"
            aria-describedby="username-hint"
          />
          {avail === 'checking' && <Loader2 className="size-4 animate-spin text-ink-500" aria-label="Memeriksa" />}
          {avail === 'available' && <Check className="size-4 text-forest-600" aria-label="Tersedia" />}
          {avail === 'taken' && <X className="size-4 text-red-600" aria-label="Sudah dipakai" />}
        </div>
        <p id="username-hint" className={`text-xs ${avail === 'taken' || avail === 'invalid' ? 'text-red-700' : 'text-ink-500'}`}>
          {avail === 'taken'
            ? `@${username} sudah dipakai. Coba variasi lain.`
            : avail === 'invalid'
              ? '3–20 karakter: huruf kecil, angka, titik (.) atau garis bawah (_).'
              : avail === 'available'
                ? `@${username} tersedia!`
                : 'Username tidak dapat diubah setelah disimpan.'}
        </p>
        {error && (
          <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy || avail === 'taken' || avail === 'invalid'}
          className="mt-2 rounded-2xl bg-forest-800 px-5 py-4 font-semibold text-white transition hover:bg-forest-700 disabled:opacity-50"
        >
          {busy ? 'Menyimpan…' : 'Mulai menjelajah'}
        </button>
        <button type="button" onClick={() => signOut()} className="text-sm text-ink-500 underline-offset-4 hover:underline">
          Gunakan akun Google lain
        </button>
      </form>
    </main>
  )
}
