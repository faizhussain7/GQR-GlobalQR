import { useEffect, useRef, type ReactNode } from 'react'
import Animated, {
  Easing,
  FadeInDown,
  FadeOut,
  Keyframe,
  LinearTransition,
  SharedTransition,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withDelay,
  withTiming,
} from 'react-native-reanimated'

export const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1)

export const SPRING = { damping: 30, stiffness: 420, mass: 1 }
export const BOUNCY = { damping: 14, stiffness: 420, mass: 0.8 }

export const rise = (index = 0) =>
  FadeInDown.duration(320)
    .delay(Math.min(index, 6) * 55)
    .easing(EASE_OUT)
    .withInitialValues({ opacity: 0, transform: [{ translateY: 28 }] })

export const pop = (delay = 0) =>
  new Keyframe({
    0: { opacity: 0, transform: [{ scale: 0.6 }] },
    70: { opacity: 1, transform: [{ scale: 1.12 }], easing: EASE_OUT },
    100: { opacity: 1, transform: [{ scale: 1 }] },
  })
    .duration(360)
    .delay(delay)

export const leave = FadeOut.duration(140)
export const reflow = LinearTransition.duration(220).easing(EASE_OUT)
export const sharedMove = SharedTransition.springify(380).dampingRatio(0.92).fadeContent()

export function Pop({ on, children }: { on: unknown; children: ReactNode }) {
  const scale = useSharedValue(1)
  const previous = useRef(on)

  useEffect(() => {
    if (previous.current === on) return
    previous.current = on
    scale.set(withSequence(withTiming(1.2, { duration: 90, easing: EASE_OUT }), withSpring(1, BOUNCY)))
  }, [on, scale])

  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }))
  return <Animated.View style={style}>{children}</Animated.View>
}

export function Burst({ color, size, delay = 120 }: { color: string; size: number; delay?: number }) {
  const progress = useSharedValue(0)

  useEffect(() => {
    progress.set(withDelay(delay, withTiming(1, { duration: 700, easing: EASE_OUT })))
  }, [delay, progress])

  const style = useAnimatedStyle(() => ({
    opacity: progress.get() === 0 ? 0 : 1 - progress.get(),
    transform: [{ scale: 0.6 + progress.get() * 1.8 }],
  }))

  return (
    <Animated.View
      pointerEvents="none"
      style={[{ position: 'absolute', width: size, height: size, borderRadius: size, borderWidth: 3, borderColor: color }, style]}
    />
  )
}

export function Shake({ active, children }: { active: boolean; children: ReactNode }) {
  const x = useSharedValue(0)

  useEffect(() => {
    if (!active) return
    const step = (to: number) => withTiming(to, { duration: 55 })
    x.set(withDelay(360, withSequence(step(-9), step(9), step(-7), step(7), step(-3), step(0))))
  }, [active, x])

  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }))
  return <Animated.View style={style}>{children}</Animated.View>
}
