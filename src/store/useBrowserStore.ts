import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export const SEARCH_ENGINES = {
  google: { label: 'Google', url: 'https://www.google.com/search?q=' },
  duckduckgo: { label: 'DuckDuckGo', url: 'https://duckduckgo.com/?q=' },
  bing: { label: 'Bing', url: 'https://www.bing.com/search?q=' },
  brave: { label: 'Brave', url: 'https://search.brave.com/search?q=' },
} as const

export type SearchEngine = keyof typeof SEARCH_ENGINES
export type Page = { url: string; title: string }

export type BrowserSettings = {
  openLinksInApp: boolean
  searchEngine: SearchEngine
  javaScript: boolean
  blockInsecure: boolean
  thirdPartyCookies: boolean
  desktopSite: boolean
  privateMode: boolean
  saveHistory: boolean
  textZoom: number
}

type BrowserStore = {
  settings: BrowserSettings
  bookmarks: Page[]
  history: Page[]
  set: <K extends keyof BrowserSettings>(key: K, value: BrowserSettings[K]) => void
  toggleBookmark: (page: Page) => void
  visit: (page: Page) => void
  clearHistory: () => void
  clearBookmarks: () => void
}

const MAX_HISTORY = 50

export const useBrowserStore = create<BrowserStore>()(
  persist(
    (set) => ({
      settings: {
        openLinksInApp: true,
        searchEngine: 'google',
        javaScript: true,
        blockInsecure: true,
        thirdPartyCookies: false,
        desktopSite: false,
        privateMode: false,
        saveHistory: true,
        textZoom: 100,
      },
      bookmarks: [],
      history: [],
      set: (key, value) => set((s) => ({ settings: { ...s.settings, [key]: value } })),
      toggleBookmark: (page) =>
        set((s) => ({
          bookmarks: s.bookmarks.some((b) => b.url === page.url)
            ? s.bookmarks.filter((b) => b.url !== page.url)
            : [page, ...s.bookmarks],
        })),
      visit: (page) =>
        set((s) => {
          if (!s.settings.saveHistory || s.settings.privateMode) return s
          return { history: [page, ...s.history.filter((h) => h.url !== page.url)].slice(0, MAX_HISTORY) }
        }),
      clearHistory: () => set({ history: [] }),
      clearBookmarks: () => set({ bookmarks: [] }),
    }),
    { name: '@globalqr_browser', storage: createJSONStorage(() => AsyncStorage) }
  )
)
