import { useEffect } from 'react'
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated'
import { EASE_OUT } from './motion'

const COUNT = 22

function Particle({ index, radius, color }: { index: number; radius: number; color: string }) {
  const progress = useSharedValue(0)
  const angle = (index / COUNT) * Math.PI * 2
  const distance = radius * [1, 0.72, 0.88][index % 3]
  const size = [10, 6, 8, 5][index % 4]

  useEffect(() => {
    progress.set(withTiming(1, { duration: 520 + (index % 3) * 90, easing: EASE_OUT }))
  }, [index, progress])

  const style = useAnimatedStyle(() => {
    const p = progress.get()
    return {
      opacity: 1 - p * p,
      transform: [
        { translateX: Math.cos(angle) * distance * p },
        { translateY: Math.sin(angle) * distance * p },
        { scale: 1 - p * 0.5 },
      ],
    }
  })

  return (
    <Animated.View
      style={[{ position: 'absolute', width: size, height: size, borderRadius: size, backgroundColor: color }, style]}
    />
  )
}

export function Particles({ radius, color }: { radius: number; color: string }) {
  if (useReducedMotion()) return null
  return Array.from({ length: COUNT }, (_, index) => <Particle key={index} index={index} radius={radius} color={color} />)
}
