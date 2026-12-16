import { createContext, useContext, useEffect, type ReactNode } from 'react'
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'
import {
  GestureDetector,
  useCompetingGestures,
  useLongPressGesture,
  usePanGesture,
  useSimultaneousGestures,
  useTapGesture,
} from 'react-native-gesture-handler'
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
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
const REST = { duration: 450, dampingRatio: 1 }
const TURN = { duration: 550, dampingRatio: 1 }
const SETTLE = { duration: 420, dampingRatio: 1 }
const NEAR = { duration: 260, dampingRatio: 1 }
const FAR = { duration: 600, dampingRatio: 1 }

export type Deck = {
  position: SharedValue<number>
  from: SharedValue<number>
  step: number
  count: number
  onSettle: (index: number) => void
}

const Tilt = createContext<{ x: SharedValue<number>; y: SharedValue<number> } | null>(null)

export function Layer({ depth, children, style }: { depth: number; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  'use no memo'
  const tilt = useContext(Tilt)
  const move = useAnimatedStyle(() => ({
    transform: [{ translateX: (tilt?.x.get() ?? 0) * depth }, { translateY: (tilt?.y.get() ?? 0) * depth }],
  }))
  return <Animated.View style={[style, move]}>{children}</Animated.View>
}

export function FlipCard({
  front,
  back,
  flipped,
  onFlip,
  onHold,
  deck,
  active = true,
  radius = 32,
  gyro,
  glowColor,
  hazeColor,
}: {
  gyro: { x: SharedValue<number>; y: SharedValue<number> }
  glowColor: string
  hazeColor: string
  front: ReactNode
  back: ReactNode
  flipped: boolean
  onFlip: () => void
  onHold: () => void
  deck?: Deck
  active?: boolean
  radius?: number
}) {
  'use no memo'
  const reduced = useReducedMotion()
  const x = useSharedValue(0)
  const y = useSharedValue(0)
  const held = useSharedValue(0)
  const tiltX = useDerivedValue(() => Math.max(-1.3, Math.min(1.3, x.get() + gyro.x.get())))
  const tiltY = useDerivedValue(() => Math.max(-1.3, Math.min(1.3, y.get() + gyro.y.get())))
  const turn = useSharedValue(0)
  const bloom = useSharedValue(0)
  const glow = useSharedValue(0)
  const lead = { x: useSharedValue(0), y: useSharedValue(0) }
  const trail = { x: useSharedValue(0), y: useSharedValue(0) }
  const midX = useSharedValue(0)
  const midY = useSharedValue(0)
  const lean = useDerivedValue(() => Math.min(0.85, Math.hypot(gyro.x.get(), gyro.y.get()) * 1.3))
  const light = useDerivedValue(() => Math.max(glow.get(), lean.get()))
  const spread = useDerivedValue(() => Math.max(bloom.get(), lean.get()))
  const leadLit = {
    x: useDerivedValue(() => lead.x.get() + gyro.x.get() * midX.get() * 1.1),
    y: useDerivedValue(() => lead.y.get() + gyro.y.get() * midY.get() * 1.1),
  }
  const trailLit = {
    x: useDerivedValue(() => trail.x.get() - gyro.x.get() * midX.get() * 0.7),
    y: useDerivedValue(() => trail.y.get() - gyro.y.get() * midY.get() * 0.7),
  }

  useEffect(() => {
    const to = flipped ? 180 : 0
    turn.set(reduced ? to : withSpring(to, TURN))
  }, [flipped, reduced, turn])

  const pan = usePanGesture({
    enabled: active,
    minDistance: 8,
    onBegin: (event) => {
      deck?.from.set(Math.round(deck.position.get()))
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
      if (deck && deck.count > 1) {
        const to = deck.from.get() - event.translationX / deck.step
        const last = deck.count - 1
        deck.position.set(to < 0 ? to * 0.3 : to > last ? last + (to - last) * 0.3 : to)
      }
      if (reduced) return
      lead.x.set(withSpring(event.x, NEAR))
      lead.y.set(withSpring(event.y, NEAR))
      trail.x.set(withSpring(event.x, FAR))
      trail.y.set(withSpring(event.y, FAR))
      x.set(Math.max(-1, Math.min(1, event.translationX / (deck && deck.count > 1 ? 420 : 150))))
      y.set(Math.max(-1, Math.min(1, event.translationY / 150)))
    },
    onDeactivate: (event) => {
      if (!deck || deck.count < 2) return
      const from = deck.from.get()
      const throwTo = event.canceled ? from : Math.round(deck.position.get() - (event.velocityX / deck.step) * 0.16)
      const target = Math.max(0, from - 2, Math.min(deck.count - 1, from + 2, throwTo))
      deck.position.set(withSpring(target, SETTLE))
      if (target !== from) scheduleOnRN(deck.onSettle, target)
    },
    onFinalize: () => {
      glow.set(withTiming(0, { duration: 600, easing: EASE_OUT }))
      held.set(withSpring(0, REST))
      lead.x.set(withSpring(midX.get(), FAR))
      lead.y.set(withSpring(midY.get(), FAR))
      trail.x.set(withSpring(midX.get(), FAR))
      trail.y.set(withSpring(midY.get(), FAR))
      x.set(withSpring(0, REST))
      y.set(withSpring(0, REST))
    },
  })
  const doubleTap = useTapGesture({
    enabled: active,
    numberOfTaps: 2,
    onActivate: () => {
      scheduleOnRN(onFlip)
    },
  })
  const hold = useLongPressGesture({
    enabled: active,
    minDuration: 500,
    onActivate: () => {
      scheduleOnRN(onHold)
    },
  })
  const gesture = useSimultaneousGestures(hold, useCompetingGestures(pan, doubleTap))

  const card = useAnimatedStyle(() => ({
    transform: [
      { perspective: 1100 },
      { rotateY: `${turn.get() + tiltX.get() * ANGLE}deg` },
      { rotateX: `${(turn.get() > 90 ? 1 : -1) * tiltY.get() * ANGLE}deg` },
      { scale: 1 - held.get() * 0.025 },
    ],
  }))
  const shadow = useAnimatedStyle(() => ({
    transform: [
      { translateX: -tiltX.get() * 18 },
      { translateY: -tiltY.get() * 18 },
      { scaleX: Math.max(0.1, Math.abs(Math.cos((turn.get() * Math.PI) / 180))) },
    ],
  }))
  const frontFace = useAnimatedStyle(() => ({ opacity: turn.get() < 90 ? 1 : 0 }))
  const backFace = useAnimatedStyle(() => ({ opacity: turn.get() < 90 ? 0 : 1 }))
  const flow = <Flow lead={leadLit} trail={trailLit} on={light} bloom={spread} radius={radius} glow={glowColor} haze={hazeColor} />

  const face = [styles.face, { borderRadius: radius }]

  return (
    <Tilt.Provider value={{ x: tiltX, y: tiltY }}>
      <GestureDetector gesture={gesture}>
        <View
          onLayout={(event) => {
            const { width, height } = event.nativeEvent.layout
            midX.set(width / 2)
            midY.set(height / 2)
            lead.x.set(width / 2)
            lead.y.set(height / 2)
            trail.x.set(width / 2)
            trail.y.set(height / 2)
          }}
        >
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
