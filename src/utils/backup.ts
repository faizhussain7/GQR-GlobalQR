import { File } from 'expo-file-system'
import { SHAPES, type Shape } from '../features/mycode/qrPath'
import { THEMES, type ThemeId } from '../features/mycode/themes'
import { MAX_CODES, usePrefsStore, type CodeStyle } from '../store/usePrefsStore'
import { useScanStore, type ScanHistoryItem } from '../store/useScanStore'
import { isSecretCode, parseQRCodeContent } from './qrParser'
import { shareFile } from './shareFile'

const MAX_LENGTH = 8000

const usable = (raw: unknown): raw is string =>
  typeof raw === 'string' && raw.length > 0 && raw.length <= MAX_LENGTH && !isSecretCode(raw)

export function saveBackup() {
  const { scanHistory } = useScanStore.getState()
  const { myCodes, codeStyles } = usePrefsStore.getState()
  const content = JSON.stringify({ app: 'globalqr', version: 1, history: scanHistory, myCodes, codeStyles })
  return shareFile('globalqr-backup.json', content, 'application/json')
}

function readItem(item: any, index: number): ScanHistoryItem | null {
  if (!usable(item?.raw)) return null
  try {
    const timestamp = Number.isFinite(item.timestamp) ? item.timestamp : Date.now()
    return {
      ...parseQRCodeContent(item.raw),
      id: `${timestamp}_r${index}`,
      timestamp,
      favourite: item.favourite === true,
      note: typeof item.note === 'string' ? item.note.slice(0, 120) : undefined,
    }
  } catch {
    return null
  }
}

function readStyle(style: any): CodeStyle {
  return {
    theme: THEMES.some((t) => t.id === style?.theme) ? (style.theme as ThemeId) : undefined,
    shape: SHAPES.includes(style?.shape) ? (style.shape as Shape) : undefined,
    name: typeof style?.name === 'string' ? style.name.slice(0, 24) : undefined,
  }
}

export async function restoreBackup() {
  const picked = await File.pickFileAsync()
  if (picked.canceled) return null
  const data = JSON.parse(await picked.result.text())
  if (data?.app !== 'globalqr' || !Array.isArray(data.history)) throw new Error('Not a GlobalQR backup')

  const items = data.history.map(readItem).filter(Boolean) as ScanHistoryItem[]
  const scans = await useScanStore.getState().importHistory(items)

  const { myCodes, codeStyles } = usePrefsStore.getState()
  const added: string[] = (Array.isArray(data.myCodes) ? data.myCodes : [])
    .filter((code: unknown) => usable(code) && !myCodes.includes(code))
    .slice(0, MAX_CODES - myCodes.length)
  usePrefsStore.setState({
    myCodes: [...myCodes, ...added],
    codeStyles: { ...codeStyles, ...Object.fromEntries(added.map((code) => [code, readStyle(data.codeStyles?.[code])])) },
  })

  return { scans, codes: added.length }
}
