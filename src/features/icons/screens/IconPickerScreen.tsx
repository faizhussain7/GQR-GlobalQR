import { getAppIconName, setAlternateAppIcon, supportsAlternateIcons } from 'expo-alternate-app-icons'
import * as Haptics from 'expo-haptics'
import { StatusBar } from 'expo-status-bar'
import { Check } from 'lucide-react-native'
import { useState } from 'react'
import { Alert, Image } from 'react-native'
import Animated from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Header, useCollapsingHeader, useHeaderHeight } from '../../../ui/Header'
import { usePalette } from '../../../ui/palette'
import { Body, Box, Label, Row, Screen, Tappable } from '../../../ui/primitives'

// `name: null` is the default icon. Other names must match app.json.
const ICONS = [
  { name: null, label: 'Code Q', preview: require('../../../../assets/logos/1-code-q/icon.png') },
  { name: 'PatternQ', label: 'Pattern Q', preview: require('../../../../assets/logos/2-pattern-q/icon.png') },
  { name: 'CodeG', label: 'Code G', preview: require('../../../../assets/logos/3-code-g/icon.png') },
  { name: 'PatternG', label: 'Pattern G', preview: require('../../../../assets/logos/4-pattern-g/icon.png') },
] as const

type IconName = (typeof ICONS)[number]['name']

export default function IconPickerScreen() {
  const insets = useSafeAreaInsets()
  const palette = usePalette()
  const { scrollY, onScroll } = useCollapsingHeader()
  const headerHeight = useHeaderHeight()
  const [selected, setSelected] = useState<string | null>(() =>
    supportsAlternateIcons ? getAppIconName() : null
  )
  const [busy, setBusy] = useState(false)

  const choose = async (name: IconName) => {
    if (!supportsAlternateIcons || name === selected || busy) return
    setBusy(true)
    try {
      await setAlternateAppIcon(name)
      setSelected(name)
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    } catch {
      Alert.alert('Could not change the icon', 'Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen>
      <StatusBar style="auto" />
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingTop: headerHeight, paddingHorizontal: 20, paddingBottom: insets.bottom + 24, gap: 16 }}
      >
        <Body color="muted">
          {supportsAlternateIcons
            ? 'Pick the mark that sits on your home screen.'
            : 'This device does not support changing the app icon.'}
        </Body>
        <Row flexWrap="wrap" justifyContent="space-between" rowGap={12}>
          {ICONS.map((icon) => {
            const active = icon.name === selected
            return (
              <Tappable
                key={icon.label}
                width="48%"
                alignItems="center"
                gap={12}
                padding={16}
                borderRadius={28}
                backgroundColor="surface"
                borderWidth={3}
                borderColor={active ? 'ink' : 'line'}
                role="radio"
                aria-checked={active}
                onPress={() => choose(icon.name)}
              >
                <Image source={icon.preview} style={{ width: 104, height: 104, borderRadius: 26 }} />
                <Row gap={6}>
                  <Label>{icon.label}</Label>
                  {active && (
                    <Box width={22} height={22} borderRadius={999} backgroundColor="accent" alignItems="center" justifyContent="center">
                      <Check size={14} color={palette.onAccent} />
                    </Box>
                  )}
                </Row>
              </Tappable>
            )
          })}
        </Row>
      </Animated.ScrollView>
      <Header title="App icon" scrollY={scrollY} />
    </Screen>
  )
}
