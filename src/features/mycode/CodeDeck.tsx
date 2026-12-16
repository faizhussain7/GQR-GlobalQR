import { useEffect, useState, type ReactNode } from 'react'
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withSpring, type SharedValue } from 'react-native-reanimated'
import type { Deck } from './FlipCard'

const SETTLE = { duration: 420, dampingRatio: 1 }

function Slot({
  place,
  position,
  step,
  width,
  children,
}: {
  place: number
  position: SharedValue<number>
  step: number
  width: number
  children: ReactNode
}) {
  'use no memo'
  const style = useAnimatedStyle(() => {
    const away = place - position.get()
    const side = Math.max(-1, Math.min(1, away))
    const far = Math.min(Math.abs(away), 2)
    return {
      zIndex: 20 - Math.round(far * 10),
      opacity: 1 - far * 0.3,
      transform: [
        { perspective: 1200 },
        { translateX: away * step },
        { translateY: Math.abs(side) * 14 },
        { rotateY: `${-side * 34}deg` },
        { rotateZ: `${side * 4}deg` },
        { scale: 1 - Math.abs(side) * 0.17 },
      ],
    }
  })
  return <Animated.View style={[{ position: 'absolute', top: 0, width }, style]}>{children}</Animated.View>
}

export function CodeDeck({
  codes,
  index,
  width,
  onSelect,
  render,
}: {
  codes: string[]
  index: number
  width: number
  onSelect: (index: number) => void
  render: (code: string, index: number, deck: Deck) => ReactNode
}) {
  'use no memo'
  const screen = useWindowDimensions().width
  const position = useSharedValue(index)
  const from = useSharedValue(index)
  const [height, setHeight] = useState(width + 110)
  const step = width * 0.84

  useEffect(() => {
    position.set(withSpring(index, SETTLE))
  }, [index, codes.length, position])

  const deck: Deck = { position, from, step, count: codes.length, onSettle: onSelect }

  return (
    <View collapsable={false} style={{ width: screen, height, alignItems: 'center', zIndex: 0 }}>
      {codes.map((code, i) =>
        Math.abs(i - index) > 2 ? null : (
          <Slot key={code} place={i} position={position} step={step} width={width}>
            <View onLayout={i === index ? (event) => setHeight(event.nativeEvent.layout.height) : undefined}>
              {render(code, i, deck)}
              {i !== index && (
                <Pressable style={StyleSheet.absoluteFill} aria-label="Show this code" onPress={() => onSelect(i)} />
              )}
            </View>
          </Slot>
        )
      )}
    </View>
  )
}
