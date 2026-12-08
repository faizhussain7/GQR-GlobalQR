import type { ScanHistoryItem } from '../../store/useScanStore'
import { headline, QR_TYPES } from '../../ui/qrTypes'
import type { QRType } from '../../utils/qrParser'

export type Entry = {
  item: ScanHistoryItem
  title: string
  label: string
  time: string
  day: string
  date: string
  search: string
}

export type Row = string | Entry

type Filter = { type: QRType | null; starred: boolean; query: string }

const clock = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' })
const calendar = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'long', year: 'numeric' })

const cache = new WeakMap<ScanHistoryItem, Entry>()

export function prepare(item: ScanHistoryItem): Entry {
  let entry = cache.get(item)
  if (!entry) {
    const date = new Date(item.timestamp)
    const title = headline(item.type, item.data ?? {}, item.raw)
    const { label } = QR_TYPES[item.type] ?? QR_TYPES.TEXT
    entry = {
      item,
      title,
      label,
      time: clock.format(date),
      day: date.toDateString(),
      date: calendar.format(date),
      search: `${title} ${item.raw} ${item.note ?? ''} ${label}`.toLowerCase(),
    }
    cache.set(item, entry)
  }
  return entry
}

export function filterEntries(entries: Entry[], { type, starred, query }: Filter) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  return entries.filter(
    (e) => (!type || e.item.type === type) && (!starred || e.item.favourite) && words.every((word) => e.search.includes(word))
  )
}

export function toRows(entries: Entry[], now = new Date()): Row[] {
  const today = now.toDateString()
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1).toDateString()
  const rows: Row[] = []
  let previous = ''
  for (const entry of entries) {
    if (entry.day !== previous) {
      previous = entry.day
      rows.push(entry.day === today ? 'Today' : entry.day === yesterday ? 'Yesterday' : entry.date)
    }
    rows.push(entry)
  }
  return rows
}
