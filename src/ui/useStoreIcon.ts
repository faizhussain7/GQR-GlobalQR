import AsyncStorage from '@react-native-async-storage/async-storage'
import { useEffect, useState } from 'react'

const WEEK = 7 * 24 * 60 * 60 * 1000

type Saved = { url: string; at: number }

// The listing page names the app's current icon. It is large, so the address is remembered for a week.
async function findIcon(id: string) {
  const page = await fetch(`https://play.google.com/store/apps/details?id=${id}&hl=en`)
  if (!page.ok) return null
  const image = (await page.text()).match(
    /<meta property="og:image" content="(https:\/\/play-lh\.googleusercontent\.com\/[^"=]+)/
  )
  return image ? `${image[1]}=s128-rp` : null
}

/** The icon of a Google Play app, or null while unknown (first visit offline, for example). */
export function useStoreIcon(id: string) {
  const [url, setUrl] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true
    const key = `@globalqr_icon_${id}`

    const load = async () => {
      const saved: Saved | null = JSON.parse((await AsyncStorage.getItem(key)) ?? 'null')
      if (saved && mounted) setUrl(saved.url)
      if (saved && Date.now() - saved.at < WEEK) return
      const found = await findIcon(id)
      if (!found) return
      if (mounted) setUrl(found)
      await AsyncStorage.setItem(key, JSON.stringify({ url: found, at: Date.now() } satisfies Saved))
    }

    // Offline or blocked: keep whatever is already shown.
    load().catch(() => {})
    return () => {
      mounted = false
    }
  }, [id])

  return url
}
