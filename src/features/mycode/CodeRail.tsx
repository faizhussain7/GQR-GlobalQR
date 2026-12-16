import { useEffect } from 'react'
import { useWindowDimensions, View } from 'react-native'
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated'
import { Box, Label, Tappable } from '../../ui/primitives'
import { describe, INK } from './Faces'

const DOT = 44
const PILL = 176
const GAP = 8

function Chip({
  code,
  name,
  place,
  position,
  onPress,
}: {
  code: string
  name: string
  place: number
  position: SharedValue<number>
  onPress: () => void
}) {
  'use no memo'
  const info = describe(code)
  const shell = useAnimatedStyle(() => {
    const near = Math.max(0, 1 - Math.abs(place - position.get()))
    return { width: DOT + (PILL - DOT) * near, backgroundColor: interpolateColor(near, [0, 1], ['#FFFFFF', INK]) }
  })
  const fade = useAnimatedStyle(() => ({ opacity: Math.max(0, 1 - Math.abs(place - position.get()) * 1.6) }))

  return (
    <Animated.View style={[{ height: DOT, borderRadius: DOT / 2, overflow: 'hidden' }, shell]}>
      <Tappable
        width={PILL}
        height={DOT}
        flexDirection="row"
        alignItems="center"
        gap={8}
        paddingLeft={6}
        role="tab"
        aria-label={name}
        onPress={onPress}
      >
        <Box width={32} height={32} borderRadius={16} alignItems="center" justifyContent="center" backgroundColor={info.tint as any}>
          <info.Icon size={16} color={INK} />
        </Box>
        <Animated.View style={fade}>
          <Label color="white" fontSize={14} numberOfLines={1} maxWidth={PILL - 56}>
            {name}
          </Label>
        </Animated.View>
      </Tappable>
    </Animated.View>
  )
}

export function CodeRail({
  codes,
  names,
  index,
  onSelect,
}: {
  codes: string[]
  names: string[]
  index: number
  onSelect: (index: number) => void
}) {
  'use no memo'
  const { width } = useWindowDimensions()
  const position = useSharedValue(index)

  useEffect(() => {
    position.set(withSpring(index, { duration: 420, dampingRatio: 1 }))
  }, [index, position])

  const track = useAnimatedStyle(() => ({
    transform: [{ translateX: width / 2 - PILL / 2 - position.get() * (DOT + GAP) }],
  }))

  return (
    <View style={{ width, height: DOT, overflow: 'hidden' }}>
      <Animated.View style={[{ flexDirection: 'row', gap: GAP, width: codes.length * (DOT + GAP) + PILL }, track]}>
        {codes.map((code, i) => (
          <Chip key={code} code={code} name={names[i]} place={i} position={position} onPress={() => onSelect(i)} />
        ))}
      </Animated.View>
    </View>
  )
}
