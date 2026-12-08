import * as Haptics from 'expo-haptics'
import { usePrefsStore } from '../store/usePrefsStore'

// Same calls as expo-haptics, silenced when haptics are turned off in Settings.
export const ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle
export const NotificationFeedbackType = Haptics.NotificationFeedbackType

const gated =
  <A extends unknown[]>(run: (...args: A) => Promise<void>) =>
  (...args: A) =>
    usePrefsStore.getState().haptics ? run(...args) : Promise.resolve()

export const selectionAsync = gated(Haptics.selectionAsync)
export const impactAsync = gated(Haptics.impactAsync)
export const notificationAsync = gated(Haptics.notificationAsync)
