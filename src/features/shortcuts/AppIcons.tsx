import { getAppIconName, setAlternateAppIcon, supportsAlternateIcons } from 'expo-alternate-app-icons'
import { Check } from 'lucide-react-native'
import { useState } from 'react'
import { Image } from 'react-native'
import Animated from 'react-native-reanimated'
import { showDialog } from '../../ui/dialog'
import * as Haptics from '../../ui/haptics'
import { pop, rise } from '../../ui/motion'
import { usePalette } from '../../ui/palette'
import { Box, Muted, Row, Tappable } from '../../ui/primitives'

const ICONS = [
  { name: null, label: 'Code Q', preview: require('../../../assets/logos/1-code-q/icon.png') },
  { name: 'PatternQ', label: 'Pattern Q', preview: require('../../../assets/logos/2-pattern-q/icon.png') },
  { name: 'CodeG', label: 'Code G', preview: require('../../../assets/logos/3-code-g/icon.png') },
  { name: 'PatternG', label: 'Pattern G', preview: require('../../../assets/logos/4-pattern-g/icon.png') },
] as const

type IconName = (typeof ICONS)[number]['name']

export function useAppIcon() {
  const [selected, setSelected] = useState<string | null>(() => (supportsAlternateIcons ? getAppIconName() : null))
  const [busy, setBusy] = useState(false)

  const choose = async (name: IconName) => {
    if (!supportsAlternateIcons || name === selected || busy) return
    setBusy(true)
    try {
      await setAlternateAppIcon(name)
      setSelected(name)
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    } catch {
      showDialog('Could not change the icon', 'Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return { icon: ICONS.find((item) => item.name === selected) ?? ICONS[0], choose }
}

export function IconStrip({ current, onChoose }: { current: IconName; onChoose: (name: IconName) => void }) {
  const palette = usePalette()
  if (!supportsAlternateIcons) return <Muted>This device does not support changing the app icon.</Muted>

  return (
    <Row justifyContent="space-between" alignItems="flex-start">
      {ICONS.map((icon, index) => {
        const active = icon.name === current
        return (
          <Animated.View key={icon.label} entering={rise(index + 2)} style={{ width: '23%' }}>
            <Tappable alignItems="center" gap={6} role="radio" aria-checked={active} onPress={() => onChoose(icon.name)}>
              <Box padding={3} borderRadius={22} borderWidth={3} borderColor={active ? 'ink' : 'transparent'}>
                <Image source={icon.preview} style={{ width: 60, height: 60, borderRadius: 16 }} />
              </Box>
              {active && (
                <Animated.View entering={pop()} style={{ position: 'absolute', top: -4, right: 0 }}>
                  <Box
                    width={22}
                    height={22}
                    borderRadius={999}
                    backgroundColor="accent"
                    alignItems="center"
                    justifyContent="center"
                  >
                    <Check size={14} color={palette.onAccent} />
                  </Box>
                </Animated.View>
              )}
              <Muted fontSize={12} color={active ? 'color' : 'muted'} numberOfLines={1}>
                {icon.label}
              </Muted>
            </Tappable>
          </Animated.View>
        )
      })}
    </Row>
  )
}
