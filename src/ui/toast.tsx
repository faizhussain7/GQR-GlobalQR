import * as Clipboard from 'expo-clipboard'
import * as Haptics from 'expo-haptics'
import { Check } from 'lucide-react-native'
import { useEffect } from 'react'
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { create } from 'zustand'
import { usePalette } from './palette'
import { Label, Row } from './primitives'

const useToast = create<{ message: string | null }>(() => ({ message: null }))

export async function copy(text: string, what = 'Copied') {
  await Clipboard.setStringAsync(text)
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
  useToast.setState({ message: what })
}

export function Toast() {
  const message = useToast((s) => s.message)
  const insets = useSafeAreaInsets()
  const palette = usePalette()

  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => useToast.setState({ message: null }), 1600)
    return () => clearTimeout(timer)
  }, [message])

  if (!message) return null
  return (
    <Animated.View
      entering={FadeInDown}
      exiting={FadeOutDown}
      pointerEvents="none"
      accessibilityLiveRegion="polite"
      style={{ position: 'absolute', left: 0, right: 0, bottom: insets.bottom + 96, alignItems: 'center' }}
    >
      <Row gap={8} backgroundColor="ink" borderRadius={999} paddingHorizontal={20} paddingVertical={12}>
        <Check size={18} color={palette.onInk} />
        <Label color="onInk">{message}</Label>
      </Row>
    </Animated.View>
  )
}
