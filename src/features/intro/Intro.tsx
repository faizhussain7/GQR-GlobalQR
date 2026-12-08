import { Camera, Lock, ShieldCheck } from 'lucide-react-native'
import { useSyncExternalStore } from 'react'
import Animated, { FadeOut } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { usePrefsStore } from '../../store/usePrefsStore'
import { rise } from '../../ui/motion'
import { palettes } from '../../ui/palette'
import { Body, Box, Button, Label, Row, Screen, Title, TypeTile } from '../../ui/primitives'

const POINTS = [
  { Icon: Camera, title: 'Point to scan', text: 'The camera is only used to read codes.' },
  { Icon: ShieldCheck, title: 'Check before you act', text: 'See where a link goes and who a payment is for.' },
  { Icon: Lock, title: 'Stays on your phone', text: 'Codes are read and saved on this device.' },
]

export default function Intro() {
  const insets = useSafeAreaInsets()
  const seen = usePrefsStore((s) => s.seenIntro)
  const dismiss = usePrefsStore((s) => s.dismissIntro)
  const hydrated = useSyncExternalStore(
    (notify) => usePrefsStore.persist.onFinishHydration(notify),
    () => usePrefsStore.persist.hasHydrated()
  )

  if (!hydrated || seen) return null

  return (
    <Animated.View exiting={FadeOut.duration(220)} style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}>
      <Screen
        paddingHorizontal={24}
        paddingTop={insets.top + 48}
        paddingBottom={insets.bottom + 24}
        justifyContent="space-between"
      >
        <Box gap={32}>
          <Title fontSize={40} role="heading">
            Welcome to GlobalQR
          </Title>
          {POINTS.map(({ Icon, title, text }, i) => (
            <Animated.View key={title} entering={rise(i * 2 + 1)}>
              <Row gap={16}>
                <TypeTile Icon={Icon} tint={palettes.dark.accent} size={56} />
                <Box flex={1}>
                  <Label>{title}</Label>
                  <Body color="muted">{text}</Body>
                </Box>
              </Row>
            </Animated.View>
          ))}
        </Box>
        <Button onPress={dismiss}>Start scanning</Button>
      </Screen>
    </Animated.View>
  )
}
