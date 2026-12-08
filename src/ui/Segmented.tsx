import * as Haptics from './haptics'
import { useEffect, useState } from 'react'
import { View, type LayoutRectangle } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated'
import { usePalette } from './palette'
import { Tappable } from './primitives'

const LEAD = { duration: 260, dampingRatio: 0.78 }
const TRAIL = { duration: 460, dampingRatio: 0.86 }

function Option({ label, active }: { label: string; active: boolean }) {
  const palette = usePalette()
  const style = useAnimatedStyle(() => ({ color: withTiming(active ? palette.onInk : palette.color, { duration: 200 }) }))
  return <Animated.Text style={[{ fontFamily: 'SpaceGrotesk_500Medium', fontSize: 14 }, style]}>{label}</Animated.Text>
}

export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  wrap,
}: {
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  wrap?: boolean
}) {
  const palette = usePalette()
  const [frames, setFrames] = useState<Record<string, LayoutRectangle>>({})
  const left = useSharedValue(0)
  const right = useSharedValue(0)
  const top = useSharedValue(0)
  const height = useSharedValue(0)
  const frame = frames[String(value)]

  useEffect(() => {
    if (!frame) return
    const end = frame.x + frame.width
    if (height.get() === 0) {
      left.set(frame.x)
      right.set(end)
      top.set(frame.y)
    } else {
      const forward = frame.x > left.get()
      left.set(withSpring(frame.x, forward ? TRAIL : LEAD))
      right.set(withSpring(end, forward ? LEAD : TRAIL))
      top.set(withSpring(frame.y, LEAD))
    }
    height.set(frame.height)
  }, [frame, left, right, top, height])

  const pill = useAnimatedStyle(() => ({
    left: left.get(),
    top: top.get(),
    width: right.get() - left.get(),
    height: height.get(),
  }))

  return (
    <View style={{ flexDirection: 'row', flexWrap: wrap ? 'wrap' : 'nowrap', gap: 8 }}>
      <Animated.View
        pointerEvents="none"
        style={[{ position: 'absolute', borderRadius: 999, backgroundColor: palette.ink }, pill]}
      />
      {options.map((option) => {
        const active = option.value === value
        return (
          <View
            key={option.value}
            onLayout={({ nativeEvent: { layout } }) => setFrames((all) => ({ ...all, [String(option.value)]: layout }))}
          >
            <Tappable
              height={40}
              paddingHorizontal={16}
              borderRadius={999}
              borderWidth={1}
              borderColor="line"
              justifyContent="center"
              role="radio"
              aria-checked={active}
              onPress={() => {
                Haptics.selectionAsync()
                onChange(option.value)
              }}
            >
              <Option label={option.label} active={active} />
            </Tappable>
          </View>
        )
      })}
    </View>
  )
}
