import { LinearGradient } from 'expo-linear-gradient'
import type { ReactNode } from 'react'
import { useEffect } from 'react'
import { StyleSheet } from 'react-native'
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler'
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated'

const BACK = { duration: 900, dampingRatio: 0.42 }
const ANGLE = 16

// A card you can tip in 3D with a finger, with a glare that follows. `flip` swings it in on arrival.
export function TiltCard({ children, radius = 28, flip }: { children: ReactNode; radius?: number; flip?: boolean }) {
  'use no memo'
  const reduced = useReducedMotion()
  const x = useSharedValue(flip && !reduced ? -2.2 : 0)
  const y = useSharedValue(0)
  const width = useSharedValue(300)

  useEffect(() => {
    x.set(withSpring(0, BACK))
  }, [x])

  const pan = usePanGesture({
    enabled: !reduced,
    activeOffsetX: [-8, 8],
    failOffsetY: [-14, 14],
    onUpdate: (event) => {
      x.set(Math.max(-1, Math.min(1, event.translationX / (width.get() / 2))))
      y.set(Math.max(-1, Math.min(1, event.translationY / 120)))
    },
    onFinalize: () => {
      x.set(withSpring(0, BACK))
      y.set(withSpring(0, BACK))
    },
  })

  const card = useAnimatedStyle(() => ({
    transform: [{ perspective: 900 }, { rotateY: `${x.get() * ANGLE}deg` }, { rotateX: `${-y.get() * ANGLE}deg` }],
  }))
  const glare = useAnimatedStyle(() => ({
    opacity: Math.min(1, Math.abs(x.get()) + Math.abs(y.get())),
    transform: [{ translateX: x.get() * width.get() * 0.6 }],
  }))

  return (
    <GestureDetector gesture={pan}>
      <Animated.View onLayout={(event) => width.set(event.nativeEvent.layout.width)} style={card}>
        {children}
        <Animated.View pointerEvents="none" style={[styles.clip, { borderRadius: radius }]}>
          <Animated.View style={[styles.fill, glare]}>
            <LinearGradient
              colors={['transparent', 'rgba(255,255,255,0.45)', 'transparent']}
              start={{ x: 0.2, y: 0 }}
              end={{ x: 0.8, y: 1 }}
              style={styles.fill}
            />
          </Animated.View>
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  )
}

const styles = StyleSheet.create({
  clip: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, overflow: 'hidden' },
  fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
})
