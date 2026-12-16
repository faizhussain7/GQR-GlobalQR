import { useKeepAwake } from 'expo-keep-awake'
import { RotateCw, X } from 'lucide-react-native'
import { useEffect, useState } from 'react'
import { BackHandler, StyleSheet, useWindowDimensions } from 'react-native'
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  SensorType,
  useAnimatedReaction,
  useAnimatedSensor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { scheduleOnRN } from 'react-native-worklets'
import * as Haptics from '../../ui/haptics'
import { Box, IconButton, Label, Row, Title } from '../../ui/primitives'
import { formatAmount } from '../../utils/upi'
import { INK, SOFT } from './Faces'
import { QrArt } from './QrArt'
import type { Shape } from './qrPath'
import type { Theme } from './themes'

const TIPPED = 3

export function Present({
  value,
  title,
  detail,
  amount,
  theme,
  shape,
  onClose,
}: {
  value: string
  title: string
  detail: string
  amount: string
  theme: Theme
  shape: Shape
  onClose: () => void
}) {
  'use no memo'
  useKeepAwake()
  const insets = useSafeAreaInsets()
  const { width, height } = useWindowDimensions()
  const [turned, setTurned] = useState(false)
  const gravity = useAnimatedSensor(SensorType.GRAVITY, { interval: 80 })
  const upright = useSharedValue(0)
  const angle = useSharedValue(0)
  const size = Math.min(width - 56, height - 320)

  useAnimatedReaction(
    () => {
      const y = gravity.sensor.get().y
      if (Math.abs(y) < TIPPED) return 0
      return Math.sign(y)
    },
    (side, previous) => {
      if (side === 0 || side === previous) return
      if (upright.get() === 0) upright.set(side)
      scheduleOnRN(setTurned, side !== upright.get())
    }
  )

  useEffect(() => {
    angle.set(withTiming(turned ? 180 : 0, { duration: 320, easing: Easing.inOut(Easing.cubic) }))
    Haptics.selectionAsync()
  }, [turned, angle])

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose()
      return true
    })
    return () => subscription.remove()
  }, [onClose])

  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${angle.get()}deg` }] }))

  return (
    <Animated.View
      entering={FadeIn.duration(200)}
      exiting={FadeOut.duration(160)}
      style={[StyleSheet.absoluteFill, { backgroundColor: '#FFFFFF' }]}
    >
      <Animated.View style={[{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20 }, spin]}>
        <Title color={theme.from} textAlign="center" numberOfLines={1} paddingHorizontal={24}>
          {title}
        </Title>
        <Animated.View entering={FadeIn.duration(220)}>
          <QrArt value={value} size={size} theme={theme} shape={shape} />
        </Animated.View>
        {amount ? (
          <Title color={INK} fontSize={40} lineHeight={1.15}>
            {formatAmount(amount)}
          </Title>
        ) : (
          <Label color={INK} numberOfLines={1} paddingHorizontal={24}>
            {detail}
          </Label>
        )}
      </Animated.View>
      <Box position="absolute" left={24} right={24} bottom={insets.bottom + 16}>
        <Row justifyContent="space-between">
          <IconButton Icon={X} label="Close" color={INK} background={SOFT} onPress={onClose} />
          <IconButton
            Icon={RotateCw}
            label="Turn the code around"
            color={INK}
            background={SOFT}
            onPress={() => setTurned((now) => !now)}
          />
        </Row>
      </Box>
    </Animated.View>
  )
}
