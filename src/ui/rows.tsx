import { ChevronRight, ExternalLink, type LucideIcon } from 'lucide-react-native'
import type { ReactNode } from 'react'
import Animated from 'react-native-reanimated'
import * as Haptics from './haptics'
import { rise } from './motion'
import { usePalette } from './palette'
import { Box, Card, Label, Muted, Tappable } from './primitives'
import { Toggle } from './Toggle'

export function Section({ title, index = 0, children }: { title: string; index?: number; children: ReactNode }) {
  return (
    <Animated.View entering={rise(index)}>
      <Box gap={8}>
        <Muted role="heading" paddingHorizontal={4}>
          {title}
        </Muted>
        <Card paddingVertical={4} paddingHorizontal={16}>
          {children}
        </Card>
      </Box>
    </Animated.View>
  )
}

const row = { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingVertical: 12 } as const

function Text({ label, hint }: { label: string; hint?: string }) {
  return (
    <Box flex={1}>
      <Label>{label}</Label>
      {hint ? <Muted>{hint}</Muted> : null}
    </Box>
  )
}

export function ToggleRow({
  label,
  hint,
  value,
  onChange,
  divider,
}: {
  label: string
  hint?: string
  value: boolean
  onChange: (value: boolean) => void
  divider?: boolean
}) {
  return (
    <Tappable
      {...row}
      borderTopWidth={divider ? 1 : 0}
      borderColor="line"
      role="switch"
      aria-checked={value}
      aria-label={label}
      onPress={() => {
        onChange(!value)
        Haptics.selectionAsync()
      }}
    >
      <Text label={label} hint={hint} />
      <Toggle value={value} />
    </Tappable>
  )
}

export function LinkRow({
  Icon,
  label,
  hint,
  onPress,
  external,
  divider,
}: {
  Icon: LucideIcon
  label: string
  hint?: string
  onPress: () => void
  external?: boolean
  divider?: boolean
}) {
  const palette = usePalette()
  const Arrow = external ? ExternalLink : ChevronRight
  return (
    <Tappable
      {...row}
      borderTopWidth={divider ? 1 : 0}
      borderColor="line"
      role={external ? 'link' : 'button'}
      onPress={() => {
        Haptics.selectionAsync()
        onPress()
      }}
    >
      <Box width={40} height={40} borderRadius={13} backgroundColor="raised" alignItems="center" justifyContent="center">
        <Icon size={19} color={palette.color} />
      </Box>
      <Text label={label} hint={hint} />
      <Arrow size={18} color={palette.muted} />
    </Tappable>
  )
}
