import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { payeeKey } from '../utils/safety'

export type ThemeChoice = 'system' | 'light' | 'dark'

type Settings = { theme: ThemeChoice; haptics: boolean; saveScans: boolean; recentShortcuts: boolean }

export const MAX_CODES = 8

type PrefsStore = Settings & {
  seenIntro: boolean
  knownPayees: string[]
  payees: Record<string, string[]>
  myCodes: string[]
  setPref: <K extends keyof Settings>(key: K, value: Settings[K]) => void
  dismissIntro: () => void
  rememberPayee: (id: string, name: string) => void
  /** Puts the code first. False when the list is full. */
  addCode: (code: string) => boolean
  removeCode: (code: string) => void
}

export const usePrefsStore = create<PrefsStore>()(
  persist(
    (set, get) => ({
      seenIntro: false,
      knownPayees: [],
      payees: {},
      myCodes: [],
      theme: 'system',
      haptics: true,
      saveScans: true,
      recentShortcuts: false,
      setPref: (key, value) => set({ [key]: value }),
      dismissIntro: () => set({ seenIntro: true }),
      rememberPayee: (rawId, name) =>
        set((s) => {
          const id = rawId.toLowerCase()
          const key = payeeKey(name)
          const earlier = s.payees[key] ?? []
          return {
            knownPayees: [id, ...s.knownPayees.filter((p) => p !== id)].slice(0, 200),
            payees: key && !earlier.includes(id) ? { ...s.payees, [key]: [...earlier, id].slice(-5) } : s.payees,
          }
        }),
      addCode: (code) => {
        const others = get().myCodes.filter((item) => item !== code)
        if (others.length >= MAX_CODES) return false
        set({ myCodes: [code, ...others] })
        return true
      },
      removeCode: (code) => set((s) => ({ myCodes: s.myCodes.filter((item) => item !== code) })),
    }),
    {
      name: '@globalqr_prefs',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      // Version 0 kept a single code in `myCode`.
      migrate: (saved, version) => {
        const { myCode, ...state } = saved as PrefsStore & { myCode?: string | null }
        return (version < 1 ? { ...state, myCodes: myCode ? [myCode] : [] } : saved) as PrefsStore
      },
    }
  )
)
