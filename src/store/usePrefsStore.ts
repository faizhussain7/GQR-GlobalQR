import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { payeeKey } from '../utils/safety'

type PrefsStore = {
  seenIntro: boolean
  knownPayees: string[]
  payees: Record<string, string[]>
  myCode: string | null
  dismissIntro: () => void
  rememberPayee: (id: string, name: string) => void
  setMyCode: (code: string | null) => void
}

export const usePrefsStore = create<PrefsStore>()(
  persist(
    (set) => ({
      seenIntro: false,
      knownPayees: [],
      payees: {},
      myCode: null,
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
      setMyCode: (myCode) => set({ myCode }),
    }),
    { name: '@globalqr_prefs', storage: createJSONStorage(() => AsyncStorage) }
  )
)
