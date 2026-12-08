import { useEffect } from 'react'
import { StyleSheet, Text, View, type TextStyle } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'

const HEIGHT = 22
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]

function Digit({ value, style }: { value: number; style: TextStyle }) {
  const y = useSharedValue(0)
  useEffect(() => {
    y.set(withSpring(-value * HEIGHT, { duration: 600, dampingRatio: 0.75 }))
  }, [value, y])
  const column = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }))

  return (
    <View style={styles.window}>
      <Animated.View style={column}>
        {DIGITS.map((digit) => (
          <Text key={digit} style={[styles.digit, style]}>
            {digit}
          </Text>
        ))}
      </Animated.View>
    </View>
  )
}

export function Ticker({ value, style }: { value: number; style: TextStyle }) {
  const digits = String(value).split('')
  return (
    <View accessible accessibilityLabel={String(value)} style={styles.row}>
      {digits.map((digit, i) => (
        <Digit key={digits.length - i} value={Number(digit)} style={style} />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  window: { height: HEIGHT, overflow: 'hidden' },
  digit: { height: HEIGHT, lineHeight: HEIGHT },
})
