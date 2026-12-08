import { useLocalSearchParams, useRouter } from 'expo-router'
import { useEffect } from 'react'
import { useScanStore } from '../../store/useScanStore'

// Every shortcut, tile and widget button lands here, so Back always returns to the scanner.
export default function ShortcutRoute() {
  const router = useRouter()
  const { action, id } = useLocalSearchParams<{ action?: string; id?: string }>()

  useEffect(() => {
    const open = async () => {
      if (action === 'torch' || action === 'photo') {
        router.dismissTo({ pathname: '/', params: { action } })
        return
      }
      if (action === 'result') await useScanStore.getState().loadHistory()
      router.dismissTo('/')
      if (action === 'my-code') router.push('/my-code')
      else if (action === 'create') router.push('/create')
      else if (action === 'history') router.push('/history')
      else if (action === 'result') {
        const { scanHistory, setCurrentScan } = useScanStore.getState()
        const item = scanHistory.find((scan) => scan.id === id)
        if (item) setCurrentScan(item)
        router.push(item ? '/result' : '/history')
      }
    }
    open()
  }, [action, id, router])

  return null
}
