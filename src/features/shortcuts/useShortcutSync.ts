import { useRouter, type Href } from 'expo-router'
import { useEffect } from 'react'
import { device } from '../../../modules/device'
import { usePrefsStore } from '../../store/usePrefsStore'
import { useScanStore } from '../../store/useScanStore'
import { headline } from '../../ui/qrTypes'

export const resultUrl = (id: string) => `globalqr://shortcut?action=result&id=${encodeURIComponent(id)}`

export function useShortcutSync() {
  const router = useRouter()
  const enabled = usePrefsStore((s) => s.recentShortcuts)
  const history = useScanStore((s) => s.scanHistory)

  useEffect(() => {
    const items = enabled
      ? history.slice(0, 3).map((scan) => ({
          id: scan.id,
          label: headline(scan.type, scan.data ?? {}, scan.raw),
          url: resultUrl(scan.id),
        }))
      : []
    device?.setRecentShortcuts?.(items).catch(() => {})
  }, [enabled, history])

  // iOS quick actions arrive through the native module; Android uses deep links.
  useEffect(() => {
    const take = () =>
      device?.takeShortcutUrl?.().then(
        (url) => url && router.push(url.replace('globalqr://', '/') as Href),
        () => {}
      )
    take()
    const subscription = device?.takeShortcutUrl ? device.addListener('onShortcut', take) : undefined
    return () => subscription?.remove()
  }, [router])
}
