import type { ReactNode } from 'react'
import { useEffect } from 'react'
import { Pressable, StyleSheet, useWindowDimensions } from 'react-native'
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler'
import Animated, {
  cancelAnimation,
  Extrapolation,
  FadeOut,
  interpolate,
  SlideOutDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'

export function Sheet({
  children,
  onClose,
  color,
  bottom,
  floating,
}: {
  children: ReactNode
  onClose: () => void
  color: string
  bottom: number
  floating?: boolean
}) {
  'use no memo'
  const { height: screen } = useWindowDimensions()
  const y = useSharedValue(screen)
  const start = useSharedValue(0)
  const size = useSharedValue(screen)

  useEffect(() => {
    y.set(withSpring(0, { duration: 420, dampingRatio: 0.82 }))
  }, [y])

  const pan = usePanGesture({
    activeOffsetY: [-8, 8],
    onActivate: () => {
      cancelAnimation(y)
      start.set(y.get())
    },
    onUpdate: (event) => {
      const next = start.get() + event.translationY
      y.set(next >= 0 ? next : next * 0.18)
    },
    onDeactivate: (event) => {
      if (!event.canceled && y.get() + event.velocityY * 0.2 > size.get() * 0.4) {
        scheduleOnRN(onClose)
      } else {
        y.set(withSpring(0, { duration: 360, dampingRatio: 0.8, velocity: event.velocityY }))
      }
    },
  })

  const sheet = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }))
  const backdrop = useAnimatedStyle(() => ({ opacity: interpolate(y.get(), [0, size.get()], [1, 0], Extrapolation.CLAMP) }))
  const margin = floating ? 12 : 0

  return (
    <Animated.View exiting={FadeOut.duration(220)} pointerEvents="box-none" style={styles.fill}>
      <Animated.View style={[styles.fill, styles.scrim, backdrop]}>
        <Pressable style={styles.fill} onPress={onClose} accessibilityLabel="Close" />
      </Animated.View>
      <Animated.View
        exiting={SlideOutDown.duration(220)}
        pointerEvents="box-none"
        style={{ position: 'absolute', left: margin, right: margin, bottom: floating ? bottom + margin : 0 }}
      >
        <GestureDetector gesture={pan}>
          <Animated.View
            onLayout={(event) => size.set(event.nativeEvent.layout.height)}
            style={[
              styles.sheet,
              { backgroundColor: color, paddingBottom: floating ? 12 : bottom + 20 },
              floating ? styles.floating : null,
              sheet,
            ]}
          >
            <Animated.View style={styles.grabber} />
            {children}
          </Animated.View>
        </GestureDetector>
      </Animated.View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  scrim: { backgroundColor: 'rgba(0,0,0,0.55)' },
  sheet: { paddingHorizontal: 12, paddingTop: 8, gap: 12, borderTopLeftRadius: 32, borderTopRightRadius: 32 },
  floating: { borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
  grabber: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: 'rgba(128,130,140,0.5)' },
})
