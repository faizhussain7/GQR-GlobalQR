import { ChevronRight } from 'lucide-react-native'
import { useEffect, useState } from 'react'
import { StyleSheet } from 'react-native'
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Polygon } from 'react-native-svg'
import type { LiveCode } from '../../../modules/zxing'
import { usePrefsStore } from '../../store/usePrefsStore'
import * as Haptics from '../../ui/haptics'
import { Box, Label, Tappable } from '../../ui/primitives'
import { parseQRCodeContent, type ParsedQRData } from '../../utils/qrParser'
import { assess } from '../../utils/safety'
import { LEVELS } from '../result/components/VerdictCard'

const TAG_WIDTH = 232
const TAG_HEIGHT = 58
const EDGE = 12
const GAP = 10

type Size = { width: number; height: number }

function toView({ points, aspect }: LiveCode, { width, height }: Size) {
  const scale = Math.max(width / aspect, height)
  const left = (width - aspect * scale) / 2
  const top = (height - scale) / 2
  return [0, 2, 4, 6].map((i) => ({ x: left + points[i] * aspect * scale, y: top + points[i + 1] * scale }))
}

function place(codes: LiveCode[], box: Size, ceiling: number, floor: number) {
  const taken: { x: number; y: number }[] = []
  const spots = new Map<number, { x: number; y: number }>()
  const free = (x: number, y: number) =>
    y >= ceiling && y <= floor && taken.every((t) => Math.abs(t.x - x) >= TAG_WIDTH || Math.abs(t.y - y) >= TAG_HEIGHT + 4)

  for (const code of codes) {
    const corners = toView(code, box)
    const xs = corners.map((p) => p.x)
    const ys = corners.map((p) => p.y)
    const centre = (Math.min(...xs) + Math.max(...xs)) / 2
    const x = Math.min(Math.max(centre - TAG_WIDTH / 2, EDGE), box.width - TAG_WIDTH - EDGE)
    const above = Math.min(...ys) - TAG_HEIGHT - GAP
    const below = Math.max(...ys) + GAP
    const step = TAG_HEIGHT + 6
    const y =
      [above, below, above - step, below + step, above - step * 2, below + step * 2].find((option) => free(x, option)) ??
      Math.min(Math.max(above, ceiling), floor)
    taken.push({ x, y })
    spots.set(code.id, { x, y })
  }
  return spots
}

function Tag({ code, x, y, onOpen }: { code: LiveCode; x: number; y: number; onOpen: (scan: ParsedQRData) => void }) {
  const scan = parseQRCodeContent(code.text)
  const verdict = assess(scan, usePrefsStore.getState())
  const { title, color, Icon } = LEVELS[verdict.level]

  const left = useSharedValue(x)
  const top = useSharedValue(y)
  useEffect(() => {
    left.set(withTiming(x, { duration: 90 }))
    top.set(withTiming(y, { duration: 90 }))
  }, [x, y, left, top])
  const place = useAnimatedStyle(() => ({ transform: [{ translateX: left.get() }, { translateY: top.get() }] }))

  useEffect(() => void Haptics.selectionAsync(), [])

  return (
    <Animated.View entering={FadeIn.duration(140)} style={[{ position: 'absolute', width: TAG_WIDTH }, place]}>
      <Tappable
        flexDirection="row"
        alignItems="center"
        gap={8}
        height={TAG_HEIGHT}
        paddingHorizontal={12}
        borderRadius={18}
        backgroundColor={color as any}
        role="button"
        aria-label={`${title}. ${verdict.summary}. Open details`}
        onPress={() => onOpen(scan)}
      >
        <Icon size={22} color="#0B0C0F" />
        <Box flex={1}>
          <Label color="#0B0C0F" fontSize={14} numberOfLines={1}>
            {title}
          </Label>
          <Label color="#0B0C0F" fontSize={12} opacity={0.75} numberOfLines={1}>
            {verdict.summary}
          </Label>
        </Box>
        <ChevronRight size={18} color="#0B0C0F" />
      </Tappable>
    </Animated.View>
  )
}

export function LensOverlay({ codes, onOpen }: { codes: LiveCode[]; onOpen: (scan: ParsedQRData) => void }) {
  const insets = useSafeAreaInsets()
  const [box, setBox] = useState<Size | null>(null)
  const memory = usePrefsStore.getState()
  const spots = box && place(codes, box, insets.top + 116, box.height - insets.bottom - 160)

  return (
    <Box
      position="absolute"
      top={0}
      right={0}
      bottom={0}
      left={0}
      pointerEvents="box-none"
      onLayout={(e) => setBox(e.nativeEvent.layout)}
    >
      {box && (
        <>
          <Svg style={StyleSheet.absoluteFill} width={box.width} height={box.height} pointerEvents="none">
            {codes.map((code) => {
              const { color } = LEVELS[assess(parseQRCodeContent(code.text), memory).level]
              return (
                <Polygon
                  key={code.id}
                  points={toView(code, box)
                    .map((p) => `${p.x},${p.y}`)
                    .join(' ')}
                  stroke={color}
                  strokeWidth={4}
                  strokeLinejoin="round"
                  fill={color}
                  fillOpacity={0.16}
                />
              )
            })}
          </Svg>
          {codes.map((code) => (
            <Tag key={code.id} code={code} {...spots!.get(code.id)!} onOpen={onOpen} />
          ))}
        </>
      )}
      <Box position="absolute" bottom={insets.bottom + 108} left={0} right={0} alignItems="center" pointerEvents="none">
        <Box backgroundColor="rgba(0,0,0,0.55)" borderRadius={999} paddingHorizontal={16} paddingVertical={8}>
          <Label color="white" fontSize={14}>
            {codes.length ? 'Tap a label for details' : 'Point at one or more codes'}
          </Label>
        </Box>
      </Box>
    </Box>
  )
}
