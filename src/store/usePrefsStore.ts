import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { Shape } from '../features/mycode/qrPath'
import type { ThemeId } from '../features/mycode/themes'
import { payeeKey } from '../utils/safety'

export type ThemeChoice = 'system' | 'light' | 'dark'

type Settings = { theme: ThemeChoice; haptics: boolean; saveScans: boolean; recentShortcuts: boolean; lookupProducts: boolean }

export const MAX_CODES = 24

export type CodeStyle = { theme?: ThemeId; shape?: Shape; name?: string }

type PrefsStore = Settings & {
  seenIntro: boolean
  knownPayees: string[]
  payees: Record<string, string[]>
  myCodes: string[]
  codeStyles: Record<string, CodeStyle>
  lastCode: string
  setLastCode: (code: string) => void
  setCodeStyle: (code: string, style: CodeStyle) => void
  setPref: <K extends keyof Settings>(key: K, value: Settings[K]) => void
  dismissIntro: () => void
  showIntro: () => void
  rememberPayee: (id: string, name: string) => void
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
      codeStyles: {},
      lastCode: '',
      setLastCode: (lastCode) => set({ lastCode }),
      setCodeStyle: (code, style) => set((s) => ({ codeStyles: { ...s.codeStyles, [code]: { ...s.codeStyles[code], ...style } } })),
      theme: 'system',
      haptics: true,
      saveScans: true,
      recentShortcuts: false,
      lookupProducts: false,
      setPref: (key, value) => set({ [key]: value }),
      dismissIntro: () => set({ seenIntro: true }),
      showIntro: () => set({ seenIntro: false }),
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
        set({ myCodes: [code, ...others], lastCode: code })
        return true
      },
      removeCode: (code) =>
        set((s) => {
          const codeStyles = { ...s.codeStyles }
          delete codeStyles[code]
          return { myCodes: s.myCodes.filter((item) => item !== code), codeStyles }
        }),
    }),
    {
      name: '@globalqr_prefs',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      migrate: (saved, version) => {
        const { myCode, ...state } = saved as PrefsStore & { myCode?: string | null }
        return (version < 1 ? { ...state, myCodes: myCode ? [myCode] : [] } : saved) as PrefsStore
      },
    }
  )
)
