import { Logo } from '../components/Logo'

export default function SetupNotice() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-6 px-5 py-10">
      <Logo className="size-14" />
      <h1 className="font-display text-3xl font-bold text-forest-900">Konfigurasi Firebase belum diisi</h1>
      <p className="text-ink-700">
        Klikshot membutuhkan proyek Firebase untuk login Google dan penyimpanan data. Ikuti langkah berikut, lalu muat ulang halaman ini.
      </p>
      <ol className="list-decimal space-y-2 pl-5 text-sm text-ink-700">
        <li>Buat proyek di Firebase Console, lalu tambahkan <b>Web App</b>.</li>
        <li>Aktifkan <b>Authentication → Sign-in method → Google</b>.</li>
        <li>Buat database <b>Cloud Firestore</b> dan deploy aturan dari <code>firestore.rules</code>.</li>
        <li>
          Salin <code>.env.example</code> menjadi <code>.env</code> dan isi nilai <code>VITE_FIREBASE_*</code>.
        </li>
        <li>
          Jalankan ulang <code>npm run dev</code> atau build ulang aplikasi.
        </li>
      </ol>
    </main>
  )
}
