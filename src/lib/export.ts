import { KINGDOM_LABEL } from '../data/species'
import { locationCategoryLabel } from '../data/locationCategories'
import { formatDateTime, formatShortDate, formatTime } from './format'
import { summarize } from './analytics'
import { toYMD } from './filters'
import type { Observation } from './types'

export interface ExportMeta {
  username: string
  filterSummary: string
}

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

function fileBase(meta: ExportMeta) {
  return `klikshot-${meta.username}-${toYMD(new Date())}`
}

const HEADERS = [
  'Tanggal',
  'Waktu',
  'Nama umum',
  'Nama ilmiah',
  'Kingdom',
  'Filum',
  'Kelas',
  'Ordo',
  'Famili',
  'Genus',
  'Jumlah',
  'Kategori lokasi',
  'Nama tempat',
  'Lintang',
  'Bujur',
  'Catatan',
  'Pengamat',
]

function row(o: Observation) {
  return [
    toYMD(o.observedAt),
    formatTime(o.observedAt),
    o.commonName,
    o.scientificName,
    `${o.taxonomy.kingdom} (${KINGDOM_LABEL[o.kingdom]})`,
    o.taxonomy.phylum,
    o.taxonomy.class,
    o.taxonomy.order,
    o.taxonomy.family,
    o.taxonomy.genus,
    o.count,
    locationCategoryLabel(o.locationCategory),
    o.locationName,
    o.location ? Number(o.location.lat.toFixed(6)) : '',
    o.location ? Number(o.location.lng.toFixed(6)) : '',
    o.notes,
    `@${o.username}`,
  ]
}

export async function exportExcel(list: Observation[], meta: ExportMeta): Promise<void> {
  const { default: ExcelJS } = await import('exceljs')
  const wb = new ExcelJS.Workbook()
  wb.creator = 'Klikshot'
  wb.created = new Date()

  const ws = wb.addWorksheet('Observasi', { views: [{ state: 'frozen', ySplit: 1, xSplit: 1 }] })
  ws.columns = [{ header: 'Foto', width: 12 }, ...HEADERS.map((h) => ({ header: h, width: Math.max(12, h.length + 4) }))]
  ws.getColumn(4).width = 26
  ws.getColumn(4).font = { italic: true }
  ws.getColumn(3).width = 24
  ws.getColumn(14).width = 26
  ws.getColumn(17).width = 40

  const header = ws.getRow(1)
  header.font = { bold: true, color: { argb: 'FFFFFFFF' } }
  header.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF14532D' } }
  header.alignment = { vertical: 'middle' }
  header.height = 22

  list.forEach((o, i) => {
    const r = ws.addRow(['', ...row(o)])
    r.height = 48
    r.alignment = { vertical: 'middle', wrapText: true }
    if (o.thumbnail.startsWith('data:image/jpeg')) {
      const id = wb.addImage({ base64: o.thumbnail, extension: 'jpeg' })
      ws.addImage(id, { tl: { col: 0.1, row: i + 1.08 }, ext: { width: 72, height: 56 }, editAs: 'oneCell' })
    }
  })
  ws.autoFilter = { from: { row: 1, column: 2 }, to: { row: 1, column: HEADERS.length + 1 } }

  const s = summarize(list)
  const info = wb.addWorksheet('Ringkasan')
  info.columns = [{ width: 28 }, { width: 50 }]
  ;[
    ['Laporan', 'Observasi Flora & Fauna — Klikshot'],
    ['Pengamat', `@${meta.username}`],
    ['Filter', meta.filterSummary],
    ['Dibuat', formatDateTime(new Date())],
    ['Total observasi', s.observations],
    ['Total individu tercatat', s.individuals],
    ['Jenis teridentifikasi', s.species],
    ['Individu fauna', s.fauna],
    ['Individu flora', s.flora],
  ].forEach(([k, v]) => {
    const r = info.addRow([k, v])
    r.getCell(1).font = { bold: true }
  })

  const buf = await wb.xlsx.writeBuffer()
  download(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `${fileBase(meta)}.xlsx`)
}

export async function exportPdf(list: Observation[], meta: ExportMeta): Promise<void> {
  const [{ jsPDF }, { autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')])
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  const pageW = doc.internal.pageSize.getWidth()
  const s = summarize(list)

  doc.setFillColor(20, 83, 45)
  doc.rect(0, 0, pageW, 24, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.text('Klikshot — Laporan Observasi Flora & Fauna', 12, 11)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.text(`Pengamat: @${meta.username}   ·   Filter: ${meta.filterSummary}   ·   Dibuat: ${formatDateTime(new Date())}`, 12, 18)

  doc.setTextColor(28, 37, 32)
  doc.setFontSize(10)
  const stats = [
    `Observasi: ${s.observations}`,
    `Individu tercatat: ${s.individuals}`,
    `Jenis: ${s.species}`,
    `Fauna: ${s.fauna} individu`,
    `Flora: ${s.flora} individu`,
  ]
  doc.text(stats.join('     '), 12, 31)

  const IMG_COL = 0
  autoTable(doc, {
    startY: 35,
    head: [['Foto', 'Tanggal', 'Jenis', 'Klasifikasi (Kingdom → Genus)', 'Jml', 'Lokasi', 'Koordinat', 'Catatan']],
    body: list.map((o) => [
      '',
      `${formatShortDate(o.observedAt)}\n${formatTime(o.observedAt)}`,
      `${o.commonName}\n${o.scientificName}`,
      [o.taxonomy.kingdom, o.taxonomy.phylum, o.taxonomy.class, o.taxonomy.order, o.taxonomy.family, o.taxonomy.genus].join(' > '),
      String(o.count),
      `${locationCategoryLabel(o.locationCategory)}${o.locationName ? `\n${o.locationName}` : ''}`,
      o.location ? `${o.location.lat.toFixed(5)},\n${o.location.lng.toFixed(5)}` : '-',
      o.notes || '-',
    ]),
    styles: { fontSize: 8, cellPadding: 2, valign: 'middle', textColor: [28, 37, 32], lineColor: [235, 230, 214], lineWidth: 0.1 },
    headStyles: { fillColor: [235, 230, 214], textColor: [28, 37, 32], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [251, 250, 245] },
    columnStyles: {
      0: { cellWidth: 22, minCellHeight: 18 },
      1: { cellWidth: 24 },
      2: { cellWidth: 40 },
      3: { cellWidth: 62 },
      4: { cellWidth: 12, halign: 'center' },
      5: { cellWidth: 38 },
      6: { cellWidth: 24 },
    },
    didDrawCell: (data) => {
      if (data.section !== 'body' || data.column.index !== IMG_COL) return
      const o = list[data.row.index]
      if (!o?.thumbnail.startsWith('data:image')) return
      try {
        const h = data.cell.height - 3
        doc.addImage(o.thumbnail, 'JPEG', data.cell.x + 1.5, data.cell.y + 1.5, Math.min(h * 1.3, data.cell.width - 3), h)
      } catch {
        /* lewati gambar rusak */
      }
    },
    didDrawPage: () => {
      const pageH = doc.internal.pageSize.getHeight()
      doc.setFontSize(8)
      doc.setTextColor(102, 115, 107)
      doc.text(`Halaman ${doc.getNumberOfPages()}`, pageW - 12, pageH - 6, { align: 'right' })
      doc.text('Dibuat dengan Klikshot', 12, pageH - 6)
    },
  })

  doc.save(`${fileBase(meta)}.pdf`)
}
