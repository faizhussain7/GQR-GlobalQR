import { useEffect, useState, type ReactNode } from 'react'
import { View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'

const SPRING = { duration: 320, dampingRatio: 1 }

export function Fit({ children }: { children: ReactNode }) {
  'use no memo'
  const [area, setArea] = useState(0)
  const [content, setContent] = useState(0)
  const scale = useSharedValue(1)
  const next = area && content ? Math.min(1, (area - 12) / content) : 1
  useEffect(() => {
    scale.set(withSpring(next, SPRING))
  }, [next, scale])
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }))

  return (
    <View
      collapsable={false}
      style={{ flex: 1, alignItems: 'center', justifyContent: 'center', zIndex: 0 }}
      onLayout={(event) => setArea(event.nativeEvent.layout.height)}
    >
      <Animated.View
        style={[{ alignItems: 'center', gap: 18, flexShrink: 0 }, style]}
        onLayout={(event) => setContent(event.nativeEvent.layout.height)}
      >
        {children}
      </Animated.View>
    </View>
  )
}
