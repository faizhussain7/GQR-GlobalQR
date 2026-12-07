import { styled, Text, View } from '@tamagui/core'
import * as Haptics from 'expo-haptics'
import type { LucideIcon } from 'lucide-react-native'
import type { ReactNode } from 'react'
import { usePalette } from './palette'

export const Box = styled(View, {})

export const Row = styled(View, { flexDirection: 'row', alignItems: 'center' })

export const Screen = styled(View, { flex: 1, backgroundColor: 'background' })

export const Card = styled(View, {
  backgroundColor: 'surface',
  borderRadius: 24,
  borderWidth: 1,
  borderColor: 'line',
  padding: 20,
})

export const Tappable = styled(View, {
  cursor: 'pointer',
  opacity: 'press:0.75',
  scale: 'press:0.97',
})

export const Title = styled(Text, {
  fontFamily: 'heading',
  color: 'color',
  fontSize: 28,
  lineHeight: 1.2,
  letterSpacing: -0.6,
})

export const Label = styled(Text, {
  fontFamily: 'medium',
  color: 'color',
  fontSize: 16,
  lineHeight: 1.35,
})

export const Body = styled(Text, { color: 'color', fontSize: 15, lineHeight: 1.45 })

export const Muted = styled(Text, { color: 'muted', fontSize: 13, lineHeight: 1.4 })

const tap = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)

export function Button({
  children,
  onPress,
  Icon,
  kind = 'primary',
  flex,
}: {
  children: ReactNode
  onPress: () => void
  Icon?: LucideIcon
  kind?: 'primary' | 'secondary' | 'danger'
  flex?: number
}) {
  const palette = usePalette()
  const color = kind === 'primary' ? palette.onAccent : kind === 'danger' ? palette.danger : palette.color

  return (
    <Tappable
      flex={flex}
      flexDirection="row"
      alignItems="center"
      justifyContent="center"
      gap={8}
      minHeight={56}
      paddingHorizontal={20}
      borderRadius={999}
      backgroundColor={kind === 'primary' ? 'accent' : 'raised'}
      role="button"
      onPress={() => {
        tap()
        onPress()
      }}
    >
      {Icon && <Icon size={20} color={color} />}
      <Label color={color}>{children}</Label>
    </Tappable>
  )
}

export function IconButton({
  Icon,
  label,
  onPress,
  color,
  background = 'raised',
  size = 48,
}: {
  Icon: LucideIcon
  label: string
  onPress: () => void
  color?: string
  background?: string
  size?: number
}) {
  const palette = usePalette()
  return (
    <Tappable
      width={size}
      height={size}
      borderRadius={999}
      alignItems="center"
      justifyContent="center"
      backgroundColor={background as any}
      role="button"
      aria-label={label}
      onPress={() => {
        tap()
        onPress()
      }}
    >
      <Icon size={size * 0.42} color={color ?? palette.color} />
    </Tappable>
  )
}

/** A soft square in the type's tint; the icon stays dark for contrast. */
export function TypeTile({ Icon, tint, size = 48 }: { Icon: LucideIcon; tint: string; size?: number }) {
  return (
    <Box
      width={size}
      height={size}
      borderRadius={size * 0.32}
      alignItems="center"
      justifyContent="center"
      backgroundColor={tint as any}
    >
      <Icon size={size * 0.46} color="#0B0C0F" />
    </Box>
  )
}
