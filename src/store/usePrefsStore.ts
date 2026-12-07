import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

type PrefsStore = {
  seenIntro: boolean
  knownPayees: string[]
  dismissIntro: () => void
  rememberPayee: (id: string) => void
}

export const usePrefsStore = create<PrefsStore>()(
  persist(
    (set) => ({
      seenIntro: false,
      knownPayees: [],
      dismissIntro: () => set({ seenIntro: true }),
      rememberPayee: (id) =>
        set((s) => ({ knownPayees: [id.toLowerCase(), ...s.knownPayees.filter((p) => p !== id.toLowerCase())].slice(0, 200) })),
    }),
    { name: '@globalqr_prefs', storage: createJSONStorage(() => AsyncStorage) }
  )
)
