import { createContext, useContext, useEffect, type ReactNode } from 'react'
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'
import {
  GestureDetector,
  useCompetingGestures,
  useLongPressGesture,
  usePanGesture,
  useTapGesture,
} from 'react-native-gesture-handler'
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'
import { EASE_OUT } from '../../ui/motion'
import { Flow } from './Flow'

const ANGLE = 18
const REST = { duration: 900, dampingRatio: 0.45 }
const TURN = { duration: 800, dampingRatio: 0.72 }
const FLICK = 900
// How far the light lags behind the finger.
const NEAR = { duration: 260, dampingRatio: 1 }
const FAR = { duration: 750, dampingRatio: 0.9 }

const Tilt = createContext<{ x: SharedValue<number>; y: SharedValue<number> } | null>(null)

/** Content that floats above the card: the larger the depth, the further it travels when the card tips. */
export function Layer({ depth, children, style }: { depth: number; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  'use no memo'
  const tilt = useContext(Tilt)
  const move = useAnimatedStyle(() => ({
    transform: [{ translateX: (tilt?.x.get() ?? 0) * depth }, { translateY: (tilt?.y.get() ?? 0) * depth }],
  }))
  return <Animated.View style={[style, move]}>{children}</Animated.View>
}

// A card you can tip in any direction. Double tap turns it over, a quick flick asks for the next one.
export function FlipCard({
  front,
  back,
  flipped,
  onFlip,
  onHold,
  onFlick,
  radius = 32,
}: {
  front: ReactNode
  back: ReactNode
  flipped: boolean
  onFlip: () => void
  onHold: () => void
  onFlick?: (step: 1 | -1) => void
  radius?: number
}) {
  'use no memo'
  const reduced = useReducedMotion()
  const x = useSharedValue(0)
  const y = useSharedValue(0)
  const held = useSharedValue(0)
  const turn = useSharedValue(0)
  const bloom = useSharedValue(0)
  const glow = useSharedValue(0)
  const lead = { x: useSharedValue(0), y: useSharedValue(0) }
  const trail = { x: useSharedValue(0), y: useSharedValue(0) }

  useEffect(() => {
    const to = flipped ? 180 : 0
    turn.set(reduced ? to : withSpring(to, TURN))
  }, [flipped, reduced, turn])

  const pan = usePanGesture({
    minDistance: 8,
    onBegin: (event) => {
      held.set(withSpring(1, REST))
      if (reduced) return
      lead.x.set(event.x)
      lead.y.set(event.y)
      trail.x.set(event.x)
      trail.y.set(event.y)
      glow.set(withTiming(1, { duration: 140, easing: EASE_OUT }))
      bloom.set(0)
      bloom.set(withTiming(1, { duration: 700, easing: EASE_OUT }))
    },
    onUpdate: (event) => {
      if (reduced) return
      lead.x.set(withSpring(event.x, NEAR))
      lead.y.set(withSpring(event.y, NEAR))
      trail.x.set(withSpring(event.x, FAR))
      trail.y.set(withSpring(event.y, FAR))
      x.set(Math.max(-1, Math.min(1, event.translationX / 150)))
      y.set(Math.max(-1, Math.min(1, event.translationY / 150)))
    },
    onDeactivate: (event) => {
      const flick = Math.abs(event.velocityX) > FLICK && Math.abs(event.translationX) > 70
      if (!event.canceled && flick && onFlick) scheduleOnRN(onFlick, event.velocityX < 0 ? 1 : -1)
    },
    onFinalize: () => {
      glow.set(withTiming(0, { duration: 600, easing: EASE_OUT }))
      held.set(withSpring(0, REST))
      x.set(withSpring(0, REST))
      y.set(withSpring(0, REST))
    },
  })
  const doubleTap = useTapGesture({
    numberOfTaps: 2,
    onActivate: () => {
      scheduleOnRN(onFlip)
    },
  })
  const hold = useLongPressGesture({
    minDuration: 500,
    onActivate: () => {
      scheduleOnRN(onHold)
    },
  })
  const gesture = useCompetingGestures(pan, doubleTap, hold)

  const card = useAnimatedStyle(() => ({
    transform: [
      { perspective: 1100 },
      { rotateY: `${turn.get() + x.get() * ANGLE}deg` },
      { rotateX: `${(turn.get() > 90 ? 1 : -1) * y.get() * ANGLE}deg` },
      { scale: 1 - held.get() * 0.025 },
    ],
  }))
  const shadow = useAnimatedStyle(() => ({
    transform: [
      { translateX: -x.get() * 18 },
      { translateY: -y.get() * 18 },
      { scaleX: Math.max(0.1, Math.abs(Math.cos((turn.get() * Math.PI) / 180))) },
    ],
  }))
  const frontFace = useAnimatedStyle(() => ({ opacity: turn.get() < 90 ? 1 : 0 }))
  const backFace = useAnimatedStyle(() => ({ opacity: turn.get() < 90 ? 0 : 1 }))
  // Drawn first on each face, so the light is behind the code and never veils it.
  const flow = <Flow lead={lead} trail={trail} on={glow} bloom={bloom} radius={radius} />

  const face = [styles.face, { borderRadius: radius }]

  return (
    <Tilt.Provider value={{ x, y }}>
      <GestureDetector gesture={gesture}>
        <View>
          <Animated.View style={[styles.fill, styles.shadow, { borderRadius: radius }, shadow]} />
          <Animated.View style={card}>
            <Animated.View pointerEvents={flipped ? 'none' : 'auto'} style={[face, frontFace]}>
              {flow}
              {front}
            </Animated.View>
            <Animated.View
              pointerEvents={flipped ? 'auto' : 'none'}
              style={[face, styles.fill, { transform: [{ rotateY: '180deg' }] }, backFace]}
            >
              {flow}
              {back}
            </Animated.View>
          </Animated.View>
        </View>
      </GestureDetector>
    </Tilt.Provider>
  )
}

const styles = StyleSheet.create({
  fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  face: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#EAEAE3' },
  shadow: { boxShadow: '0px 20px 44px rgba(11,12,15,0.18)' },
})
