import * as Haptics from './haptics'
import { Star, Trash2 } from 'lucide-react-native'
import type { ReactNode } from 'react'
import { useLayoutEffect, useState } from 'react'
import { StyleSheet, useWindowDimensions, View } from 'react-native'
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler'
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'
import { usePalette } from './palette'

const THRESHOLD = 96

const tick = () => {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
}

// Mounted only once a row has been swiped, so resting rows stay cheap.
function Underlay({ x }: { x: SharedValue<number> }) {
  'use no memo'
  const palette = usePalette()
  const star = useAnimatedStyle(() => ({ opacity: x.get() > 0 ? 1 : 0 }))
  const trash = useAnimatedStyle(() => ({ opacity: x.get() < 0 ? 1 : 0 }))
  const icon = useAnimatedStyle(() => ({
    transform: [{ scale: withSpring(Math.abs(x.get()) > THRESHOLD ? 1.35 : 0.9, { duration: 260, dampingRatio: 0.6 }) }],
  }))

  return (
    <>
      <Animated.View style={[styles.under, { backgroundColor: palette.accent }, star]}>
        <Animated.View style={icon}>
          <Star size={22} color={palette.onAccent} />
        </Animated.View>
      </Animated.View>
      <Animated.View style={[styles.under, styles.end, { backgroundColor: palette.danger }, trash]}>
        <Animated.View style={icon}>
          <Trash2 size={22} color="#FFFFFF" />
        </Animated.View>
      </Animated.View>
    </>
  )
}

export function SwipeRow({
  id,
  children,
  onDelete,
  onStar,
}: {
  id: string
  children: ReactNode
  onDelete: (id: string) => void
  onStar: (id: string) => void
}) {
  'use no memo'
  const { width } = useWindowDimensions()
  const x = useSharedValue(0)
  const start = useSharedValue(0)
  const armed = useSharedValue(0)
  const [swiped, setSwiped] = useState<string | null>(null)

  // The list reuses this view for other scans.
  useLayoutEffect(() => {
    cancelAnimation(x)
    x.set(0)
  }, [id, x])

  const pan = usePanGesture({
    activeOffsetX: [-14, 14],
    failOffsetY: [-10, 10],
    onActivate: () => {
      cancelAnimation(x)
      start.set(x.get())
      scheduleOnRN(setSwiped, id)
    },
    onUpdate: (event) => {
      const next = start.get() + event.translationX
      x.set(next)
      const side = next > THRESHOLD ? 1 : next < -THRESHOLD ? -1 : 0
      if (side !== armed.get()) {
        armed.set(side)
        if (side !== 0) scheduleOnRN(tick)
      }
    },
    onDeactivate: (event) => {
      const projected = x.get() + event.velocityX * 0.15
      armed.set(0)
      if (!event.canceled && projected < -THRESHOLD) {
        x.set(withSpring(-width, { duration: 300, dampingRatio: 1, velocity: event.velocityX, overshootClamping: true }))
        scheduleOnRN(onDelete, id)
        return
      }
      if (!event.canceled && projected > THRESHOLD) scheduleOnRN(onStar, id)
      x.set(withSpring(0, { duration: 380, dampingRatio: 0.72, velocity: event.velocityX }))
    },
  })

  const row = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }))

  return (
    <View>
      {swiped === id && <Underlay x={x} />}
      <GestureDetector gesture={pan}>
        <Animated.View style={row}>{children}</Animated.View>
      </GestureDetector>
    </View>
  )
}

const styles = StyleSheet.create({
  under: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 8,
    left: 0,
    borderRadius: 20,
    paddingHorizontal: 28,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  end: { alignItems: 'flex-end' },
})
