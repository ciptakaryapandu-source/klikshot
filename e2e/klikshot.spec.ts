import { expect, test, type Page } from '@playwright/test'
import ExcelJS from 'exceljs'
import { readFileSync } from 'node:fs'

const PHOTO = new URL('./fixtures/komodo.jpg', import.meta.url).pathname
const USERNAME = `tester_${Date.now().toString(36).slice(-5)}`

// Popup Google memuat skrip dari apis.google.com. Di lingkungan CI tanpa akses internet,
// login Google dilakukan langsung ke Auth Emulator memakai kredensial Google palsu.
async function signInWithGoogle(page: Page) {
  await page.goto('/')
  await expect(page.getByRole('button', { name: /Masuk dengan Google/ })).toBeVisible()
  await page.evaluate(
    ([email, name]) => (window as unknown as { __klikshotEmulatorSignIn: (e: string, n: string) => Promise<unknown> }).__klikshotEmulatorSignIn(email, name),
    [`${USERNAME}@example.com`, 'Penguji Klikshot'],
  )
}

function nav(page: Page, name: string) {
  return page.getByRole('navigation', { name: 'Navigasi utama' }).getByRole('link', { name, exact: true }).click()
}

async function addObservation(page: Page, species: string, category: string, place: string) {
  await nav(page, 'Potret')
  await page.getByTestId('gallery-input').setInputFiles(PHOTO)
  await expect(page.getByAltText('Pratinjau foto temuan')).toBeVisible()
  await page.getByTestId('species-picker').click()
  await page.getByLabel('Cari jenis').fill(species)
  await page.getByRole('option', { name: new RegExp(species) }).first().click()
  await page.getByLabel('Kategori lokasi').selectOption(category)
  await page.getByLabel(/Nama tempat/).fill(place)
}

test('alur lengkap: daftar, potret, offline, sinkron, peta, dasbor, ekspor, bagikan', async ({ page, context }) => {
  page.on('pageerror', (e) => console.log('[pageerror]', e.message))
  page.on('console', (m) => m.type() === 'error' && !m.text().includes('Failed to load resource') && console.log('[console]', m.text().slice(0, 300)))
  // 1. Daftar via Google + isi username
  await signInWithGoogle(page)
  await expect(page.getByRole('heading', { name: 'Pilih username kamu' })).toBeVisible()
  await page.getByLabel('Username').fill(USERNAME)
  await expect(page.getByText(`@${USERNAME} tersedia!`)).toBeVisible()
  await page.getByRole('button', { name: 'Mulai menjelajah' }).click()
  await expect(page.getByRole('heading', { name: 'Riwayat observasi' })).toBeVisible()
  await expect(page.getByText('Belum ada temuan')).toBeVisible()

  // 2. Potret + taksonomi terisi otomatis + simpan (online)
  await addObservation(page, 'Komodo', 'savana', 'TN Komodo, Loh Buaya')
  await expect(page.getByTestId('taxon-kingdom')).toHaveText('Animalia (Fauna)')
  await expect(page.getByTestId('taxon-phylum')).toHaveText('Chordata')
  await expect(page.getByTestId('taxon-class')).toHaveText('Reptilia')
  await expect(page.getByTestId('taxon-order')).toHaveText('Squamata')
  await expect(page.getByTestId('taxon-family')).toHaveText('Varanidae')
  await expect(page.getByTestId('taxon-genus')).toHaveText('Varanus')
  await expect(page.getByTestId('location-text')).toContainText('-8.54860, 119.68270')
  await page.getByRole('button', { name: 'Simpan observasi' }).click()
  await expect(page.getByTestId('observation-title')).toHaveText('Komodo')
  await expect(page.getByTestId('sync-status')).toHaveAttribute('data-state', 'synced')

  // 3. Mode offline: simpan → antre lokal → sinkron otomatis saat online
  await context.setOffline(true)
  await expect(page.getByTestId('sync-status')).toHaveAttribute('data-state', 'offline')
  await addObservation(page, 'Anggrek Bulan', 'hutan', 'Hutan Mbeliling')
  await expect(page.getByTestId('taxon-kingdom')).toHaveText('Plantae (Flora)')
  await expect(page.getByTestId('taxon-family')).toHaveText('Orchidaceae')
  await page.getByRole('button', { name: 'Simpan offline' }).click()
  await expect(page.getByText(/tersimpan di perangkat/)).toBeVisible()
  await expect(page.getByTestId('observation-title')).toHaveText('Anggrek Bulan')
  await nav(page, 'Riwayat')
  await expect(page.getByTestId('observation-card')).toHaveCount(2)
  await expect(page.getByTestId('pending-badge')).toHaveCount(1)
  await expect(page.getByTestId('sync-status')).toContainText('1 menunggu')

  await context.setOffline(false)
  await expect(page.getByTestId('pending-badge')).toHaveCount(0, { timeout: 60_000 })
  await expect(page.getByTestId('sync-status')).toHaveAttribute('data-state', 'synced')
  await expect(page.getByText(/berhasil disinkronkan/)).toBeVisible()

  // 4. Filter riwayat berdasarkan kategori lokasi & tanggal
  await page.getByLabel('Kategori lokasi').selectOption('hutan')
  await expect(page.getByTestId('observation-card')).toHaveCount(1)
  await expect(page.getByTestId('observation-card')).toContainText('Anggrek Bulan')
  await page.getByRole('button', { name: 'Reset filter' }).click()
  await page.getByLabel('Sampai tanggal').fill('2020-01-01')
  await expect(page.getByText('Tidak ada observasi yang cocok')).toBeVisible()
  await page.getByRole('button', { name: 'Reset filter' }).click()
  await expect(page.getByTestId('observation-card')).toHaveCount(2)

  // 5. Ekspor Excel & PDF
  const [xlsx] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Ekspor Excel' }).click()])
  expect(xlsx.suggestedFilename()).toMatch(new RegExp(`^klikshot-${USERNAME}-.*\\.xlsx$`))
  const wb = new ExcelJS.Workbook()
  await wb.xlsx.load(readFileSync(await xlsx.path()))
  const ws = wb.getWorksheet('Observasi')!
  expect(ws.rowCount).toBe(3)
  const names = [ws.getRow(2).getCell(4).value, ws.getRow(3).getCell(4).value]
  expect(names).toContain('Komodo')
  expect(names).toContain('Anggrek Bulan')
  expect(ws.getImages().length).toBe(2)

  const [pdf] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Ekspor PDF' }).click()])
  expect(pdf.suggestedFilename()).toMatch(/\.pdf$/)
  expect(readFileSync(await pdf.path()).subarray(0, 4).toString()).toBe('%PDF')

  // Regresi: kartu riwayat tidak boleh melebar melewati layar ponsel (nav bawah jadi tersembunyi).
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width)
  // 6. Peta komunitas & dasbor
  await nav(page, 'Peta')
  // 160 data contoh (seed) + 2 milik penguji (+ data dari run tes sebelumnya)
  await expect(page.getByTestId('map-count')).toHaveText(/^\d+ titik temuan$/)
  await expect.poll(async () => parseInt(await page.getByTestId('map-count').innerText(), 10)).toBeGreaterThanOrEqual(162)
  await page.getByRole('button', { name: 'Temuan saya' }).click()
  await expect(page.getByTestId('map-count')).toHaveText('2 titik temuan')

  await nav(page, 'Dasbor')
  await expect(page.getByRole('heading', { name: 'Dasbor analitik' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Tren populasi jenis' })).toBeVisible()
  await page.getByRole('button', { name: 'Saya' }).click()
  await expect(page.getByText('Observasi', { exact: true }).locator('..')).toContainText('2')

  // 7. Profil terhubung dengan riwayat
  await nav(page, 'Profil')
  await expect(page.getByTestId('profile-username')).toHaveText(`@${USERNAME}`)
  await expect(page.getByTestId('observation-card')).toHaveCount(2)

  // 8. Bagikan ke media sosial
  await page.getByTestId('observation-card').filter({ hasText: 'Komodo' }).click()
  await page.getByRole('button', { name: 'Bagikan ke media sosial' }).click()
  await expect(page.getByAltText('Pratinjau kartu temuan')).toBeVisible()
  await expect(page.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute('href', /wa\.me.*Komodo/)
  await expect(page.getByRole('link', { name: 'X' })).toHaveAttribute('href', /twitter\.com\/intent\/tweet/)
  await page.getByRole('button', { name: 'Tutup' }).click()

  // 9. Dropdown jenis: filter kawasan TN Gunung Gede Pangrango
  await nav(page, 'Potret')
  await page.getByTestId('species-picker').click()
  await page.getByRole('button', { name: /TN Gede Pangrango/ }).click()
  await expect(page.getByRole('option', { name: /Komodo/ })).toHaveCount(0)
  await expect(page.getByRole('listbox', { name: 'Daftar jenis' }).getByRole('option')).toHaveCount(28)
  await page.getByRole('option', { name: /Kodok Merah/ }).click()
  await expect(page.getByTestId('taxon-class')).toHaveText('Amphibia')
  await expect(page.getByTestId('taxon-order')).toHaveText('Anura')
  await expect(page.getByTestId('taxon-family')).toHaveText('Bufonidae')
  await expect(page.getByTestId('taxon-genus')).toHaveText('Leptophryne')
  await nav(page, 'Riwayat')

  // 10. Aplikasi tetap terbuka saat dimuat ulang tanpa internet (service worker + cache Firestore)
  await page.evaluate(() => navigator.serviceWorker.ready)
  await context.setOffline(true)
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Riwayat observasi' })).toBeVisible()
  await expect(page.getByTestId('observation-card')).toHaveCount(2)
  await context.setOffline(false)
})
