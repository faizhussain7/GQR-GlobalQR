import { useRouter } from 'expo-router'
import { ArrowLeft } from 'lucide-react-native'
import type { ReactNode } from 'react'
import { StyleSheet } from 'react-native'
import Animated, {
  clamp,
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { usePalette } from './palette'
import { Box, IconButton, Label, Row, Title } from './primitives'

const BAR = 64
const LARGE = 56

function progress(y: number, from: number, to: number) {
  'worklet'
  return interpolate(y, [from, to], [0, 1], Extrapolation.CLAMP)
}

export function useCollapsingHeader() {
  const scrollY = useSharedValue(0)
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.set(event.contentOffset.y)
  })
  const reset = () => {
    scrollY.set(0)
  }
  return { scrollY, onScroll, reset }
}

export function useHeaderHeight(below = 0) {
  return useSafeAreaInsets().top + BAR + LARGE + below
}

export function Header({
  title,
  right,
  scrollY,
  below = 0,
  children,
}: {
  title: string
  right?: ReactNode
  scrollY: SharedValue<number>
  below?: number
  children?: ReactNode
}) {
  const router = useRouter()
  const palette = usePalette()
  const { top } = useSafeAreaInsets()

  const backdrop = useAnimatedStyle(() => ({
    transform: [{ translateY: -clamp(scrollY.get(), 0, LARGE) }],
  }))
  const line = useAnimatedStyle(() => ({ opacity: progress(scrollY.get(), LARGE - 12, LARGE) }))
  const large = useAnimatedStyle(() => ({
    opacity: 1 - progress(scrollY.get(), 0, LARGE * 0.7),
    transform: [{ translateY: -clamp(scrollY.get(), 0, LARGE) }, { scale: 1 - 0.12 * progress(scrollY.get(), 0, LARGE) }],
  }))
  const small = useAnimatedStyle(() => ({
    opacity: progress(scrollY.get(), LARGE * 0.6, LARGE),
    transform: [{ translateY: 8 * (1 - progress(scrollY.get(), LARGE * 0.6, LARGE)) }],
  }))
  const pinned = useAnimatedStyle(() => ({
    transform: [{ translateY: -clamp(scrollY.get(), 0, LARGE) }],
  }))

  return (
    <Box position="absolute" top={0} left={0} right={0} pointerEvents="box-none">
      <Animated.View
        style={[styles.backdrop, { height: top + BAR + LARGE + below, backgroundColor: palette.background }, backdrop]}
      >
        <Animated.View style={[styles.line, { backgroundColor: palette.line }, line]} />
      </Animated.View>

      <Animated.View style={[styles.large, { top: top + BAR }, large]}>
        <Title role="heading" numberOfLines={1}>
          {title}
        </Title>
      </Animated.View>

      {children && (
        <Animated.View style={[styles.pinned, { top: top + BAR + LARGE, height: below }, pinned]}>{children}</Animated.View>
      )}

      <Row position="absolute" top={top} left={20} right={20} height={BAR} justifyContent="space-between">
        <IconButton Icon={ArrowLeft} label="Back" onPress={() => router.back()} />
        <Animated.View pointerEvents="none" style={[styles.small, small]}>
          <Label numberOfLines={1} fontSize={17}>
            {title}
          </Label>
        </Animated.View>
        <Box width={48}>{right}</Box>
      </Row>
    </Box>
  )
}

const styles = StyleSheet.create({
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0 },
  line: { position: 'absolute', bottom: 0, left: 0, right: 0, height: StyleSheet.hairlineWidth },
  large: { position: 'absolute', left: 20, right: 20, transformOrigin: 'left center' },
  pinned: { position: 'absolute', left: 0, right: 0 },
  small: { flex: 1, alignItems: 'center', paddingHorizontal: 12 },
})
