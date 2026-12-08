import type { ReactNode } from 'react'
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming, type SharedValue } from 'react-native-reanimated'
import * as Haptics from './haptics'
import { BOUNCY, EASE_OUT, pop, SPRING } from './motion'

// How much wider the pressed segment gets. Its neighbours give up the same amount, so the bar keeps its width.
const GROW = 8
// Extra room on the curved side of an end segment, where the round capsule would cut into a caption.
const CURVE = 8

/** The dark glass the docks are made of. */
export const GLASS = 'rgba(20,22,28,0.82)'

const AnimatedPressable = Animated.createAnimatedComponent(Pressable)

export type DockItem = {
  label: string
  onPress: () => void
  children: ReactNode
  /** Space on each side of the content. */
  pad: number
  /** Small text under the content, on screens wide enough for it. */
  caption?: string
  captionColor?: string
  background?: string
  /** For on/off items: the colour that floods the segment while on. */
  activeColor?: string
  active?: boolean
}

function Segment({
  item,
  index,
  count,
  height,
  captioned,
  pressed,
  amount,
}: {
  item: DockItem
  index: number
  count: number
  height: number
  captioned: boolean
  pressed: SharedValue<number>
  amount: SharedValue<number>
}) {
  const { active = false } = item
  const caption = captioned ? item.caption : undefined
  // A caption is wider than an icon, so it needs less space around it.
  const pad = caption ? Math.max(6, item.pad - 11) : item.pad
  const start = caption && index === 0 ? CURVE : 0
  const end = caption && index === count - 1 ? CURVE : 0
  const touch = useSharedValue(0)

  const segment = useAnimatedStyle(() => {
    const shift = pressed.get() === index ? GROW : -GROW / Math.max(1, count - 1)
    const side = pad + amount.get() * shift
    return { paddingLeft: side + start, paddingRight: side + end }
  })
  const glow = useAnimatedStyle(() => ({ opacity: touch.get() }))
  const content = useAnimatedStyle(() => ({ transform: [{ scale: 1 - touch.get() * 0.14 }] }))
  const flood = useAnimatedStyle(() => ({
    opacity: withTiming(active ? 1 : 0, { duration: 160, easing: EASE_OUT }),
    transform: [{ scale: withSpring(active ? 1 : 0.2, SPRING) }],
  }))

  return (
    <AnimatedPressable
      style={[styles.segment, { height, backgroundColor: item.background }, segment]}
      role="button"
      aria-label={item.label}
      aria-pressed={item.activeColor ? active : undefined}
      onPressIn={() => {
        pressed.set(index)
        amount.set(withSpring(1, BOUNCY))
        touch.set(withTiming(1, { duration: 80, easing: EASE_OUT }))
      }}
      onPressOut={() => {
        amount.set(withSpring(0, BOUNCY))
        touch.set(withTiming(0, { duration: 260, easing: EASE_OUT }))
      }}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
        item.onPress()
      }}
    >
      {item.activeColor && (
        <Animated.View
          pointerEvents="none"
          style={[
            { position: 'absolute', width: height * 1.8, height: height * 1.8, borderRadius: height },
            { backgroundColor: item.activeColor },
            flood,
          ]}
        />
      )}
      <Animated.View pointerEvents="none" style={[styles.glow, glow]} />
      <Animated.View entering={pop(120 + index * 60)}>
        <Animated.View style={[caption ? styles.stack : null, content]}>
          {item.children}
          {caption ? (
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={1.15}
              style={[styles.caption, { color: item.captionColor ?? 'white' }]}
            >
              {caption}
            </Text>
          ) : null}
        </Animated.View>
      </Animated.View>
    </AnimatedPressable>
  )
}

/** Buttons joined into one glass capsule, split by full-height dividers. */
export function Dock({
  items,
  height,
  color,
  captionsFrom,
}: {
  items: DockItem[]
  height: number
  color: string
  /** The narrowest screen, in points, that still has room for the captions. */
  captionsFrom: number
}) {
  const captioned = useWindowDimensions().width >= captionsFrom
  const pressed = useSharedValue(-1)
  const amount = useSharedValue(0)

  return (
    <View style={[styles.dock, { height, backgroundColor: color }]}>
      {items.map((item, index) => (
        <View key={index} style={styles.slot}>
          {index > 0 && <View style={styles.divider} />}
          <Segment
            item={item}
            index={index}
            count={items.length}
            height={height - 2}
            captioned={captioned}
            pressed={pressed}
            amount={amount}
          />
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  stack: { alignItems: 'center', gap: 2, minWidth: 44 },
  caption: { fontFamily: 'SpaceGrotesk_500Medium', fontSize: 10, lineHeight: 13, textAlign: 'center' },
  dock: {
    flexDirection: 'row',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    overflow: 'hidden',
  },
  slot: { flexDirection: 'row' },
  divider: { width: 1, alignSelf: 'stretch', backgroundColor: 'rgba(255,255,255,0.14)' },
  segment: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  glow: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(255,255,255,0.16)' },
})
