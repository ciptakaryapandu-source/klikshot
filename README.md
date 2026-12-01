# Klikshot — Potret Flora & Fauna

Aplikasi web (PWA) untuk pengunjung wisata: potret flora & fauna, pilih jenisnya dari daftar,
dan klasifikasi **Kingdom → Filum → Kelas → Ordo → Famili → Genus** terisi otomatis. Data
tersimpan di **Firebase**, tetap bisa dipakai **offline**, dan tersinkron otomatis saat online.

![Tangkapan layar](docs/screenshots/04-taksonomi-otomatis.png)

## Fitur

| Fitur | Keterangan |
|---|---|
| Daftar/masuk Google | Firebase Authentication (Google). Pengguna baru memilih **username** unik (sekali, tidak dapat diubah). |
| Potret temuan | Kamera langsung (`capture`) atau galeri. Foto dikompres di perangkat (≤ ~700 KB) + thumbnail. Lokasi & waktu dibaca dari EXIF foto galeri bila ada. |
| Dropdown jenis | 85 jenis flora & fauna Indonesia (termasuk 28 jenis **TN Gunung Gede Pangrango**), dikelompokkan, bisa dicari, dan bisa difilter per kawasan. Memilih jenis mengisi taksonomi otomatis (`src/data/species.ts`). |
| Lokasi | GPS perangkat (bekerja tanpa internet), dapat disesuaikan dengan ketuk/geser penanda di peta. Kategori lokasi (hutan, pantai, laut, mangrove, …) + nama destinasi. |
| Offline & sinkron otomatis | Cache persisten Firestore (IndexedDB) + service worker (Workbox). Observasi saat offline masuk antrean dan dikirim otomatis begitu online; status tampil di kanan atas & pada kartu (“Belum tersinkron”). |
| Peta temuan | Leaflet + OpenStreetMap, klaster penanda, filter *semua pengunjung / temuan saya*, fauna/flora, kategori lokasi. Ubin peta yang pernah dibuka di-cache untuk offline. |
| Riwayat | Dikelompokkan per tanggal, filter **rentang tanggal**, **kategori lokasi**, kelompok, dan pencarian. Filter tersimpan di URL. |
| Ekspor | **PDF** (jsPDF, dengan foto mini) dan **Excel** (ExcelJS, dengan foto, filter kolom, lembar ringkasan) — mengikuti filter aktif. |
| Dasbor analitik | Tren individu fauna vs flora, tren populasi 5 jenis teratas (atau satu jenis pilihan, dengan tampilan tabel), jenis paling sering dijumpai, sebaran per habitat. Filter cakupan, periode, kategori lokasi. |
| Profil | Terhubung otomatis dengan riwayat observasi (`userId`), statistik, lencana penjelajah, temuan terbaru. |
| Bagikan | Kartu temuan 1080×1350 otomatis + Web Share API (Instagram, WhatsApp, dll. di ponsel), tautan WhatsApp/Facebook/X/Telegram, unduh gambar, salin teks. Koordinat GPS **tidak** ikut dibagikan (melindungi satwa langka). |

## Teknologi

React 19 + TypeScript + Vite, Tailwind CSS v4, Firebase (Auth + Cloud Firestore), vite-plugin-pwa,
Leaflet, Recharts, jsPDF, ExcelJS.

Foto disimpan sebagai JPEG terkompresi di Firestore (koleksi `observationPhotos`) agar penyimpanan &
sinkronisasi offline ditangani sepenuhnya oleh Firestore dan aplikasi tetap berjalan pada paket gratis
(Spark) — Cloud Storage for Firebase kini memerlukan paket Blaze.

## Menyiapkan Firebase (sekali saja)

1. Buka [Firebase Console](https://console.firebase.google.com) → **Add project** (mis. `klikshot`). Google Analytics boleh dimatikan.
2. **Build → Authentication → Get started → Sign-in method → Google → Enable** (pilih email dukungan) → Save.
3. **Build → Firestore Database → Create database** → lokasi `asia-southeast2 (Jakarta)` → mode **production**.
4. **Build → Hosting → Get started** → klik *Next* sampai selesai (cukup untuk membuat situs default; perintah CLI di wizard tidak perlu dijalankan).
5. **Project settings (⚙️) → General → Your apps → ikon Web `</>`** → daftarkan aplikasi “Klikshot”. Catat nilai `projectId`, `apiKey`, `appId`, dan `messagingSenderId` dari konfigurasi yang ditampilkan.
6. **Project settings → Service accounts → Generate new private key** → file JSON terunduh. Simpan baik-baik, jangan di-commit.
7. Beri izin deploy ke service account tersebut: buka [Google Cloud Console → IAM](https://console.cloud.google.com/iam-admin/iam), pilih proyek yang sama, klik ✏️ pada `firebase-adminsdk-…@<project-id>.iam.gserviceaccount.com`, lalu tambahkan peran **Firebase Admin** dan **Service Usage Consumer** → Save.

## Deploy otomatis (GitHub Actions)

Workflow `.github/workflows/firebase-deploy.yml` berjalan pada setiap push ke `main` (dan bisa dijalankan manual dari tab **Actions**):

1. **Tes** — cek tipe, unit test, dan tes end-to-end memakai Firebase Emulator.
2. **Deploy** — build aplikasi dengan konfigurasi Firebase Anda lalu `firebase deploy --only hosting,firestore` (Hosting + aturan keamanan + indeks Firestore).

Isi di GitHub: **repo → Settings → Secrets and variables → Actions**

| Jenis | Nama | Isi |
|---|---|---|
| Secret | `FIREBASE_SERVICE_ACCOUNT` | Seluruh isi file JSON dari langkah 6 |
| Variable | `FIREBASE_PROJECT_ID` | `projectId` |
| Variable | `FIREBASE_API_KEY` | `apiKey` |
| Variable | `FIREBASE_APP_ID` | `appId` |
| Variable | `FIREBASE_MESSAGING_SENDER_ID` | `messagingSenderId` (opsional) |
| Variable | `APP_URL` | URL publik untuk teks berbagi (opsional, bawaan `https://<project-id>.web.app`) |

Konfigurasi Web Firebase (`apiKey` dkk.) memang bersifat publik dan aman disimpan sebagai *Variable*; keamanan
data dijaga oleh `firestore.rules`. Hanya service account yang wajib disimpan sebagai *Secret*.

Selama secret/variable belum lengkap, langkah deploy dilewati dengan peringatan (tes tetap berjalan). Setelah
semuanya diisi, buka tab **Actions → Deploy ke Firebase → Run workflow**. Aplikasi akan tersedia di
`https://<project-id>.web.app`.

## Menjalankan secara lokal

Salin `.env.example` menjadi `.env`, isi `VITE_FIREBASE_*`, lalu:

```bash
npm install
```

```bash
npm run dev
```

Deploy manual dari komputer sendiri (alternatif GitHub Actions). Ganti `PROJECT_ID`:

```bash
npx firebase login
```

```bash
npm run build && npx firebase deploy --only hosting,firestore --project PROJECT_ID
```

## Pengujian

- Unit test (logika filter, analitik, katalog taksonomi):

```bash
npm test
```

- End-to-end dengan Firebase Emulator (memerlukan Java 21+). Jalankan emulator di terminal terpisah, isi data contoh, lalu tes:

```bash
npm run emulators
```

```bash
npm run seed:emulator
```

```bash
npm run e2e
```

Tes e2e mencakup: daftar + username, potret & taksonomi otomatis, simpan **offline** → sinkron otomatis,
filter riwayat, ekspor Excel/PDF (isi file diverifikasi), peta, dasbor, profil, berbagi, dan memuat ulang
aplikasi tanpa internet. Di mode emulator, login memakai kredensial Google palsu ke Auth Emulator
(`window.__klikshotEmulatorSignIn`, hanya aktif bila `VITE_USE_EMULATOR=true`).

## Struktur data Firestore

```
users/{uid}                  uid, username, displayName, email, photoURL, createdAt
usernames/{username}         uid                     ← menjamin username unik
observations/{id}            userId, username, speciesId, commonName, scientificName, kingdom,
                             taxonomy{kingdom,phylum,class,order,family,genus}, count, thumbnail,
                             location{lat,lng,accuracy}, locationName, locationCategory, notes,
                             observedAt, createdAt
observationPhotos/{id}       userId, dataUrl (JPEG)
```

Aturan keamanan (`firestore.rules`): semua pengguna yang login dapat membaca observasi (peta & dasbor
komunitas); hanya pemilik yang dapat membuat/menghapus datanya, dengan validasi bentuk data.

## Menambah jenis

Tambahkan satu baris di `FAUNA` atau `FLORA` pada `src/data/species.ts`:

```ts
['id-unik', 'Nama Umum', 'Genus spesies', 'Kelompok', 'Filum', 'Kelas', 'Ordo', 'Famili', 'Genus'],
```

Agar jenis muncul di filter kawasan (mis. *TN Gede Pangrango*), tambahkan id-nya ke `speciesIds` kawasan
terkait di `AREAS`, atau tambahkan kawasan baru di sana.

`npm test` memeriksa id unik, taksonomi lengkap, kecocokan genus dengan nama ilmiah, dan id jenis di setiap kawasan.
