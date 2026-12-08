import { styled, Text, View, type GetProps } from '@tamagui/core'
import * as Haptics from './haptics'
import type { LucideIcon } from 'lucide-react-native'
import type { ReactNode } from 'react'
import type { DimensionValue } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated'
import { EASE_OUT, SPRING, sharedMove } from './motion'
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

const PressView = styled(View, { cursor: 'pointer' })

export function Tappable({
  flex,
  width,
  onPressIn,
  onPressOut,
  ...props
}: Omit<GetProps<typeof PressView>, 'flex' | 'width'> & { flex?: number; width?: DimensionValue }) {
  const pressed = useSharedValue(0)
  const style = useAnimatedStyle(() => ({
    opacity: 1 - pressed.get() * 0.18,
    transform: [{ scale: 1 - pressed.get() * 0.04 }],
  }))

  return (
    <Animated.View style={[{ flex, width }, style]}>
      <PressView
        {...props}
        width={width === undefined ? undefined : '100%'}
        flexGrow={flex ? 1 : undefined}
        onPressIn={(event) => {
          pressed.set(withTiming(1, { duration: 80, easing: EASE_OUT }))
          onPressIn?.(event)
        }}
        onPressOut={(event) => {
          pressed.set(withSpring(0, SPRING))
          onPressOut?.(event)
        }}
      />
    </Animated.View>
  )
}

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

export function TypeTile({ Icon, tint, size = 48, tag }: { Icon: LucideIcon; tint: string; size?: number; tag?: string }) {
  return (
    <Animated.View
      sharedTransitionTag={tag}
      sharedTransitionStyle={tag ? sharedMove : undefined}
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.32,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: tint,
      }}
    >
      <Icon size={size * 0.46} color="#0B0C0F" />
    </Animated.View>
  )
}

export function Chip({
  label,
  active,
  onPress,
  role = 'button',
}: {
  label: string
  active: boolean
  onPress: () => void
  role?: 'button' | 'radio'
}) {
  const palette = usePalette()
  const fill = useAnimatedStyle(() => {
    const on = withTiming(active ? 1 : 0, { duration: 180, easing: EASE_OUT })
    return { opacity: on, transform: [{ scale: withTiming(active ? 1 : 0.8, { duration: 180, easing: EASE_OUT }) }] }
  })

  return (
    <Tappable
      height={40}
      paddingHorizontal={16}
      borderRadius={999}
      justifyContent="center"
      backgroundColor="raised"
      role={role}
      aria-selected={role === 'button' ? active : undefined}
      aria-checked={role === 'radio' ? active : undefined}
      onPress={() => {
        Haptics.selectionAsync()
        onPress()
      }}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, borderRadius: 999, backgroundColor: palette.ink },
          fill,
        ]}
      />
      <Label fontSize={14} color={active ? 'onInk' : 'color'}>
        {label}
      </Label>
    </Tappable>
  )
}
