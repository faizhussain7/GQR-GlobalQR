import { Switch } from '@tamagui/switch'
import { View } from 'react-native'
import { usePalette } from './palette'

// Only draws the switch. The row around it takes the press (see ToggleRow).
export function Toggle({ value }: { value: boolean }) {
  const palette = usePalette()
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Switch
        checked={value}
        width={52}
        height={32}
        padding={3}
        borderWidth={0}
        borderRadius={999}
        backgroundColor={(value ? palette.accent : palette.line) as any}
      >
        <Switch.Thumb
          transition="quick"
          width={26}
          height={26}
          borderRadius={999}
          backgroundColor={(value ? palette.onAccent : palette.surface) as any}
        />
      </Switch>
    </View>
  )
}
