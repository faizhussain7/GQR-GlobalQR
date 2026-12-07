import { Camera, Lock, ShieldCheck } from 'lucide-react-native'
import { useEffect, useState } from 'react'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { usePrefsStore } from '../../store/usePrefsStore'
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
  const [hydrated, setHydrated] = useState(usePrefsStore.persist.hasHydrated())

  useEffect(() => {
    const unsubscribe = usePrefsStore.persist.onFinishHydration(() => setHydrated(true))
    if (usePrefsStore.persist.hasHydrated()) setHydrated(true)
    return unsubscribe
  }, [])

  if (!hydrated || seen) return null

  return (
    <Screen
      position="absolute"
      top={0}
      right={0}
      bottom={0}
      left={0}
      paddingHorizontal={24}
      paddingTop={insets.top + 48}
      paddingBottom={insets.bottom + 24}
      justifyContent="space-between"
    >
      <Box gap={32}>
        <Title fontSize={40} role="heading">
          Welcome to GlobalQR
        </Title>
        {POINTS.map(({ Icon, title, text }) => (
          <Row key={title} gap={16}>
            <TypeTile Icon={Icon} tint={palettes.dark.accent} size={56} />
            <Box flex={1}>
              <Label>{title}</Label>
              <Body color="muted">{text}</Body>
            </Box>
          </Row>
        ))}
      </Box>
      <Button onPress={dismiss}>Start scanning</Button>
    </Screen>
  )
}
