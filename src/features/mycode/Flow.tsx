import { StyleSheet } from 'react-native'
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated'
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg'

export type Light = { x: SharedValue<number>; y: SharedValue<number> }

// A round pool of colour that fades to nothing, so it has no edge to see.
function Pool({
  light,
  size,
  color,
  on,
  bloom,
}: {
  light: Light
  size: number
  color: string
  on: SharedValue<number>
  bloom: SharedValue<number>
}) {
  'use no memo'
  const style = useAnimatedStyle(() => ({
    opacity: Math.max(0, Math.min(1, on.get())),
    transform: [
      { translateX: light.x.get() - size / 2 },
      { translateY: light.y.get() - size / 2 },
      { scale: 0.35 + bloom.get() * 0.65 },
    ],
  }))
  const id = `pool-${size}`

  return (
    <Animated.View style={[styles.pool, { width: size, height: size }, style]}>
      <Svg width={size} height={size}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={color} stopOpacity="0.95" />
            <Stop offset="0.45" stopColor={color} stopOpacity="0.6" />
            <Stop offset="1" stopColor={color} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={size / 2} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  )
}

/** Green light under the card's content. The wide pool trails the small one, which makes it flow. */
export function Flow({
  lead,
  trail,
  on,
  bloom,
  radius,
}: {
  lead: Light
  trail: Light
  on: SharedValue<number>
  bloom: SharedValue<number>
  radius: number
}) {
  return (
    <Animated.View pointerEvents="none" style={[styles.clip, { borderRadius: radius }]}>
      <Pool light={trail} size={520} color="#7BE495" on={on} bloom={bloom} />
      <Pool light={lead} size={320} color="#C8F751" on={on} bloom={bloom} />
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  clip: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, overflow: 'hidden' },
  pool: { position: 'absolute', top: 0, left: 0 },
})
