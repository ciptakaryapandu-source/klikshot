const dateFmt = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const shortDateFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
const timeFmt = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' })
const numFmt = new Intl.NumberFormat('id-ID')
const compactFmt = new Intl.NumberFormat('id-ID', { notation: 'compact', maximumFractionDigits: 1 })

export const formatDate = (d: Date) => dateFmt.format(d)
export const formatShortDate = (d: Date) => shortDateFmt.format(d)
export const formatTime = (d: Date) => timeFmt.format(d).replace('.', ':')
export const formatDateTime = (d: Date) => `${shortDateFmt.format(d)}, ${formatTime(d)}`
export const formatNumber = (n: number) => numFmt.format(n)
export const formatCompact = (n: number) => (n < 10000 ? numFmt.format(n) : compactFmt.format(n))

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
}
