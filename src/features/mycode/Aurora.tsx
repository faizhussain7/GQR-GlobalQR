import { useEffect } from 'react'
import { StyleSheet, useWindowDimensions } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated'
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg'
import type { Theme } from './themes'

type Tilt = { x: SharedValue<number>; y: SharedValue<number> }

function Blob({
  id,
  color,
  size,
  left,
  top,
  depth,
  drift,
  tilt,
}: {
  id: string
  color: string
  size: number
  left: number
  top: number
  depth: number
  drift: SharedValue<number>
  tilt: Tilt
}) {
  'use no memo'
  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: Math.sin(drift.get() * Math.PI * 2 + depth) * 28 + tilt.x.get() * depth },
      { translateY: Math.cos(drift.get() * Math.PI * 2 + depth) * 22 + tilt.y.get() * depth },
    ],
  }))

  return (
    <Animated.View style={[{ position: 'absolute', left, top, width: size, height: size }, style]}>
      <Svg width={size} height={size}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={color} stopOpacity="0.5" />
            <Stop offset="1" stopColor={color} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={size / 2} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  )
}

export function Aurora({ theme, tilt }: { theme: Theme; tilt: Tilt }) {
  'use no memo'
  const reduced = useReducedMotion()
  const { width, height } = useWindowDimensions()
  const drift = useSharedValue(0)

  useEffect(() => {
    if (reduced) return
    drift.set(withRepeat(withTiming(1, { duration: 14000, easing: Easing.linear }), -1))
  }, [drift, reduced])

  const page = useAnimatedStyle(() => ({ backgroundColor: withTiming(theme.page, { duration: 450 }) }))

  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }, page]}>
      <Blob id="a1" color={theme.glow} size={width * 1.2} left={-width * 0.5} top={height * 0.08} depth={34} drift={drift} tilt={tilt} />
      <Blob id="a2" color={theme.haze} size={width * 1.3} left={width * 0.25} top={height * 0.36} depth={-44} drift={drift} tilt={tilt} />
      <Blob id="a3" color={theme.glow} size={width} left={-width * 0.2} top={height * 0.62} depth={22} drift={drift} tilt={tilt} />
    </Animated.View>
  )
}
