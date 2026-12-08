import { ArrowRight } from 'lucide-react-native'
import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, {
  cancelAnimation,
  Easing,
  FadeInDown,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSpring,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated'
import { EASE_OUT } from '../../ui/motion'
import { palettes } from '../../ui/palette'
import { Box, Label, Row } from '../../ui/primitives'
import { QR_TYPES } from '../../ui/qrTypes'
import { LEVELS } from '../result/components/VerdictCard'
import { FORMATS, SAMPLES } from './symbols'

export const STAGE = { width: 300, height: 340 }

const ink = '#0B0C0F'
const { accent, raised, line, muted } = palettes.dark
const SPRING = { duration: 620, dampingRatio: 0.7 }

type SceneProps = { active: boolean }

function useEntrance(active: boolean, delay = 0) {
  const value = useSharedValue(0)
  useEffect(() => {
    value.set(active ? withDelay(delay, withSpring(1, SPRING)) : withTiming(0, { duration: 160 }))
  }, [active, delay, value])
  return value
}

function useLoop(active: boolean, duration: number, reverse: boolean, easing = Easing.inOut(Easing.cubic)) {
  const reduced = useReducedMotion()
  const value = useSharedValue(0)
  useEffect(() => {
    if (!active || reduced) {
      cancelAnimation(value)
      value.set(0)
      return
    }
    value.set(withRepeat(withTiming(1, { duration, easing }), -1, reverse))
    return () => cancelAnimation(value)
  }, [active, duration, easing, reduced, reverse, value])
  return value
}

function Marquee({ active }: SceneProps) {
  const [width, setWidth] = useState(0)
  const run = useLoop(active, 16000, false, Easing.linear)
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: -run.get() * width }] }))

  return (
    <View style={styles.marquee}>
      <Animated.View style={[styles.track, style]}>
        {[0, 1].map((copy) => (
          <View key={copy} style={styles.set} onLayout={copy ? undefined : (e) => setWidth(e.nativeEvent.layout.width)}>
            {FORMATS.map((format) => (
              <View key={format} style={styles.format}>
                <Label color="white" fontSize={13}>
                  {format}
                </Label>
              </View>
            ))}
          </View>
        ))}
      </Animated.View>
    </View>
  )
}

function Corner({ style }: { style: object }) {
  return <Box position="absolute" width={36} height={36} borderColor={accent as any} {...style} />
}

export function CodesScene({ active }: SceneProps) {
  const [index, setIndex] = useState(0)
  const sweep = useLoop(active, 900, true)
  const sample = SAMPLES[index]

  useEffect(() => {
    if (!active) return
    const timer = setInterval(() => setIndex((i) => (i + 1) % SAMPLES.length), 1800)
    return () => clearInterval(timer)
  }, [active])

  const beam = useAnimatedStyle(() => ({ transform: [{ translateY: sweep.get() * 172 }] }))

  return (
    <Box width={STAGE.width} height={STAGE.height} alignItems="center" justifyContent="space-between">
      <Box width={232} height={216} alignItems="center" justifyContent="center">
        <Corner style={{ top: 0, left: 0, borderTopWidth: 5, borderLeftWidth: 5, borderTopLeftRadius: 22 }} />
        <Corner style={{ top: 0, right: 0, borderTopWidth: 5, borderRightWidth: 5, borderTopRightRadius: 22 }} />
        <Corner style={{ bottom: 0, left: 0, borderBottomWidth: 5, borderLeftWidth: 5, borderBottomLeftRadius: 22 }} />
        <Corner style={{ bottom: 0, right: 0, borderBottomWidth: 5, borderRightWidth: 5, borderBottomRightRadius: 22 }} />
        <View style={styles.tile}>
          <Animated.View key={sample.format} entering={ZoomIn.duration(260).easing(EASE_OUT)}>
            {sample.art}
          </Animated.View>
          <Animated.View style={[styles.beam, beam]} />
        </View>
      </Box>

      <Box height={44}>
        <Animated.View key={sample.format} entering={FadeInDown.duration(240)}>
          <Box alignItems="center" gap={4}>
            <Label color={accent as any}>{sample.format}</Label>
            <Row gap={6}>
              <ArrowRight size={14} color={muted} />
              <Label color="white" fontSize={14}>
                {sample.result}
              </Label>
            </Row>
          </Box>
        </Animated.View>
      </Box>

      <Marquee active={active} />
    </Box>
  )
}

const ACTIONS = ['Pay', 'Open', 'Join', 'Save', 'Write', 'Call', 'Send', 'Map', 'Add', 'Copy']
const ORDER = ['UPI', 'URL', 'WIFI', 'VCARD', 'EMAIL', 'PHONE', 'SMS', 'GEO', 'EVENT', 'TEXT'] as const

function Kind({ active, index }: SceneProps & { index: number }) {
  const enter = useEntrance(active, 80 + index * 70)
  const style = useAnimatedStyle(() => ({
    opacity: enter.get(),
    transform: [{ translateY: (1 - enter.get()) * 40 }, { scale: 0.7 + enter.get() * 0.3 }],
  }))
  const type = ORDER[index]
  const { Icon, tint, label } = QR_TYPES[type]

  return (
    <Animated.View style={[styles.kind, style]}>
      <View style={[styles.kindIcon, { backgroundColor: tint }]}>
        <Icon size={18} color={ink} />
      </View>
      <Box flex={1}>
        <Label color="white" fontSize={14}>
          {ACTIONS[index]}
        </Label>
        <Label color={muted as any} fontSize={11} numberOfLines={1}>
          {label}
        </Label>
      </Box>
    </Animated.View>
  )
}

export function ActionsScene({ active }: SceneProps) {
  return (
    <View style={styles.grid}>
      {ORDER.map((type, index) => (
        <Kind key={type} active={active} index={index} />
      ))}
    </View>
  )
}

const VERDICTS = [
  { ...LEVELS.clear, example: 'A payee you know' },
  { ...LEVELS.caution, example: 'A shortened link' },
  { ...LEVELS.danger, example: 'Same name, new UPI ID' },
]

function VerdictRow({ active, index }: SceneProps & { index: number }) {
  const enter = useEntrance(active, 120 + index * 160)
  const style = useAnimatedStyle(() => ({
    opacity: enter.get(),
    transform: [{ translateX: (1 - enter.get()) * (index % 2 ? 90 : -90) }, { scale: 0.9 + enter.get() * 0.1 }],
  }))
  const { Icon, color, title, example } = VERDICTS[index]

  return (
    <Animated.View style={style}>
      <Row gap={14} width={280} padding={16} borderRadius={22} backgroundColor={color as any}>
        <Icon size={28} color={ink} />
        <Box flex={1}>
          <Label color={ink}>{title}</Label>
          <Label color={ink} fontSize={13} opacity={0.7}>
            {example}
          </Label>
        </Box>
      </Row>
    </Animated.View>
  )
}

export function VerdictScene({ active }: SceneProps) {
  return (
    <Box width={STAGE.width} height={STAGE.height} alignItems="center" justifyContent="center" gap={12}>
      {VERDICTS.map((verdict, index) => (
        <VerdictRow key={verdict.title} active={active} index={index} />
      ))}
    </Box>
  )
}

const styles = StyleSheet.create({
  tile: {
    width: 204,
    height: 188,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  beam: {
    position: 'absolute',
    top: 6,
    left: 8,
    right: 8,
    height: 4,
    borderRadius: 4,
    backgroundColor: accent,
    boxShadow: '0px 0px 18px 4px rgba(200,247,81,0.8)',
  },
  marquee: { width: STAGE.width, overflow: 'hidden' },
  track: { flexDirection: 'row', width: 2400 },
  set: { flexDirection: 'row', gap: 8, paddingRight: 8 },
  format: {
    height: 32,
    paddingHorizontal: 12,
    borderRadius: 999,
    justifyContent: 'center',
    backgroundColor: raised,
    borderWidth: 1,
    borderColor: line,
  },
  grid: {
    width: STAGE.width,
    height: STAGE.height,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignContent: 'center',
    justifyContent: 'space-between',
    rowGap: 10,
  },
  kind: {
    width: 145,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 18,
    backgroundColor: raised,
    borderWidth: 1,
    borderColor: line,
  },
  kindIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
})
