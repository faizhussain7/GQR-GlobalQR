import * as Haptics from '../ui/haptics'
import { useFocusEffect } from 'expo-router'
import { Check, ScanLine } from 'lucide-react-native'
import { useCallback, useEffect, useRef, useState } from 'react'
import { AppState, Linking, StyleSheet, useWindowDimensions, View, type GestureResponderEvent } from 'react-native'
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import Svg, { Path } from 'react-native-svg'
import { Camera, useCameraDevice, useCameraPermission, useFrameProcessor } from 'react-native-vision-camera'
import { useRunOnJS } from 'react-native-worklets-core'
import { scanFrame, type LiveCode } from '../../modules/zxing'
import { BOUNCY, Burst, pop, rise } from '../ui/motion'
import { Particles } from '../ui/Particles'
import { palettes } from '../ui/palette'
import { Body, Box, Button, Label, Title } from '../ui/primitives'

declare const global: object

const { accent } = palettes.dark
const RADIUS = 32
const ARM = 36
const SCAN_INTERVAL_MS = 125
const LIVE_INTERVAL_MS = 66

const roundedSquare = (x: number, y: number, s: number, r: number) =>
  `M${x + r} ${y}H${x + s - r}A${r} ${r} 0 0 1 ${x + s} ${y + r}V${y + s - r}A${r} ${r} 0 0 1 ${x + s - r} ${y + s}` +
  `H${x + r}A${r} ${r} 0 0 1 ${x} ${y + s - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`

const corners = (x: number, y: number, s: number, r: number) =>
  `M${x} ${y + r + ARM}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}H${x + r + ARM}` +
  `M${x + s - r - ARM} ${y}H${x + s - r}A${r} ${r} 0 0 1 ${x + s} ${y + r}V${y + r + ARM}` +
  `M${x + s} ${y + s - r - ARM}V${y + s - r}A${r} ${r} 0 0 1 ${x + s - r} ${y + s}H${x + s - r - ARM}` +
  `M${x + r + ARM} ${y + s}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + s - r}V${y + s - r - ARM}`

function Viewfinder({ color, live, caught }: { color: string; live: boolean; caught: boolean }) {
  const { width, height } = useWindowDimensions()
  const [box, setBox] = useState({ width, height })
  const size = Math.min(box.width * 0.72, box.height * 0.5, 320)
  const x = (box.width - size) / 2
  const y = (box.height - size) / 2 - 24

  const reduceMotion = useReducedMotion()
  const sweep = useSharedValue(0)
  useEffect(() => {
    if (reduceMotion || !live) return
    sweep.set(0)
    sweep.set(withRepeat(withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.quad) }), -1, true))
    return () => cancelAnimation(sweep)
  }, [live, reduceMotion, sweep])
  const line = useAnimatedStyle(() => ({ transform: [{ translateY: 20 + sweep.get() * (size - 40) }] }))

  const lock = useSharedValue(1)
  useEffect(() => {
    if (caught) {
      lock.set(withSpring(0.84, BOUNCY))
      return
    }
    lock.set(1.14)
    lock.set(withSpring(1, BOUNCY))
  }, [caught, color, live, lock])
  const frame = useAnimatedStyle(() => ({ transform: [{ scale: lock.get() }] }))

  return (
    <Box
      position="absolute"
      top={0}
      right={0}
      bottom={0}
      left={0}
      pointerEvents="none"
      onLayout={(e) => setBox(e.nativeEvent.layout)}
    >
      <Svg width={box.width} height={box.height}>
        <Path
          d={`M0 0H${box.width}V${box.height}H0Z${roundedSquare(x, y, size, RADIUS)}`}
          fill="rgba(4,5,8,0.62)"
          fillRule="evenodd"
        />
      </Svg>
      <Animated.View style={[{ position: 'absolute', top: y - 4, left: x - 4 }, frame]}>
        <Svg width={size + 8} height={size + 8}>
          <Path d={corners(4, 4, size, RADIUS)} stroke={color} strokeWidth={5} strokeLinecap="round" fill="none" />
        </Svg>
      </Animated.View>
      <Animated.View
        style={[
          { position: 'absolute', top: y, left: x + 24, width: size - 48, height: 2, borderRadius: 2, backgroundColor: color },
          { opacity: live ? 1 : 0 },
          line,
        ]}
      />
      {caught && (
        <View
          style={{
            position: 'absolute',
            top: y,
            left: x,
            width: size,
            height: size,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Burst color={accent} size={size * 0.6} delay={0} />
          <Particles color={accent} radius={size * 0.75} />
          <Animated.View
            entering={pop()}
            style={{
              width: 88,
              height: 88,
              borderRadius: 44,
              backgroundColor: accent,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Check size={44} color="#0B0C0F" strokeWidth={3} />
          </Animated.View>
        </View>
      )}
      <Box position="absolute" top={y + size + 24} left={0} right={0} alignItems="center">
        <Box backgroundColor="rgba(0,0,0,0.55)" borderRadius={999} paddingHorizontal={16} paddingVertical={8}>
          <Label color="white" fontSize={14}>
            Pinch to zoom · tap to focus
          </Label>
        </Box>
      </Box>
    </Box>
  )
}

function Notice({ title, text, action }: { title: string; text: string; action?: { label: string; run: () => void } }) {
  return (
    <Animated.View entering={rise()} style={{ flex: 1 }}>
      <Box flex={1} alignItems="center" justifyContent="center" padding={32} gap={16} backgroundColor="#07080B">
        <Box width={88} height={88} borderRadius={28} backgroundColor={accent} alignItems="center" justifyContent="center">
          <ScanLine size={40} color="#0B0C0F" />
        </Box>
        <Title color="white" textAlign="center">
          {title}
        </Title>
        <Body color="#9BA0AA" textAlign="center">
          {text}
        </Body>
        {action && <Button onPress={action.run}>{action.label}</Button>}
      </Box>
    </Animated.View>
  )
}

export default function QRScannerView({
  onCodesScanned,
  torch,
  paused,
  tone = accent,
  accept,
  caught,
  continuous,
  onLive,
}: {
  onLive?: (codes: LiveCode[]) => void
  continuous?: boolean
  onCodesScanned: (codes: string[]) => void
  torch: boolean
  paused: boolean
  tone?: string
  accept: (code: string) => boolean
  caught: boolean
}) {
  const { hasPermission, requestPermission } = useCameraPermission()
  const device = useCameraDevice('back')
  const [focused, setFocused] = useState(true)
  const [foreground, setForeground] = useState(AppState.currentState === 'active')
  const [cameraError, setCameraError] = useState<string | null>(null)
  const locked = useRef(false)
  const camera = useRef<Camera>(null)
  const touch = useRef<{ x: number; y: number; at: number } | null>(null)

  const wasPaused = useRef(false)
  useEffect(() => {
    if (paused) {
      wasPaused.current = true
      return
    }
    if (!wasPaused.current) return
    wasPaused.current = false
    const timer = setTimeout(() => (locked.current = false), 1500)
    return () => clearTimeout(timer)
  }, [paused])

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      setForeground(state === 'active')
      if (state === 'active') setCameraError(null)
    })
    return () => subscription.remove()
  }, [])

  useFocusEffect(
    useCallback(() => {
      locked.current = false
      setFocused(true)
      return () => setFocused(false)
    }, [])
  )

  const handleValues = (values: string[]) => {
    if (!focused || paused || locked.current) return
    const fresh = [...new Set(values)].filter(accept)
    if (!fresh.length) return
    locked.current = true
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    onCodesScanned(fresh)
    if (continuous) setTimeout(() => (locked.current = false), 900)
  }
  const onValues = useRunOnJS(handleValues, [focused, paused, onCodesScanned, accept, continuous])

  const live = onLive != null
  useEffect(() => {
    locked.current = live
  }, [live])
  const onTracked = useRunOnJS((codes: LiveCode[]) => onLive?.(codes), [onLive])

  const touchStart = ({ nativeEvent }: GestureResponderEvent) => {
    touch.current =
      nativeEvent.touches.length === 1 ? { x: nativeEvent.locationX, y: nativeEvent.locationY, at: Date.now() } : null
  }

  const touchEnd = ({ nativeEvent }: GestureResponderEvent) => {
    const start = touch.current
    touch.current = null
    if (!start || !device?.supportsFocus || Date.now() - start.at > 250) return
    if (Math.hypot(nativeEvent.locationX - start.x, nativeEvent.locationY - start.y) > 12) return
    camera.current?.focus({ x: start.x, y: start.y }).catch(() => {})
  }

  const frameProcessor = useFrameProcessor(
    (frame) => {
      'worklet'
      const state = global as unknown as { lastScanAt?: number; showing?: boolean }
      const now = performance.now()
      if (now - (state.lastScanAt ?? 0) < (live ? LIVE_INTERVAL_MS : SCAN_INTERVAL_MS)) return
      state.lastScanAt = now
      const found = scanFrame(frame)
      if (live) {
        if (found.length || state.showing) onTracked(found)
        state.showing = found.length > 0
        return
      }
      const texts: string[] = []
      for (let i = 0; i < found.length; i++) if (found[i].seen) texts.push(found[i].text)
      if (texts.length) onValues(texts)
    },
    [onValues, onTracked, live]
  )

  if (!hasPermission) {
    return (
      <Notice
        title="Scan anything"
        text="GlobalQR needs your camera to read codes. Your scan history stays on this device."
        action={{
          label: 'Allow camera',
          run: async () => {
            if (!(await requestPermission())) Linking.openSettings()
          },
        }}
      />
    )
  }

  if (!device) {
    return <Notice title="No camera found" text="This device has no back camera available." />
  }

  if (cameraError) {
    return (
      <Notice
        title="Camera is blocked"
        text={
          cameraError === 'system/camera-is-restricted'
            ? 'Your phone is not allowing the camera. Check that Camera access is on in quick settings, then try again. You can still scan from a photo.'
            : 'The camera could not start. Close other apps that use it, then try again.'
        }
        action={{ label: 'Try again', run: () => setCameraError(null) }}
      />
    )
  }

  return (
    <Box flex={1} backgroundColor="black">
      <View style={StyleSheet.absoluteFill} onTouchStart={touchStart} onTouchEnd={touchEnd}>
        <Camera
          ref={camera}
          style={StyleSheet.absoluteFill}
          device={device}
          isActive={focused && foreground}
          onError={(error) => setCameraError(error.code)}
          pixelFormat="yuv"
          frameProcessor={frameProcessor}
          torch={torch && device.hasTorch ? 'on' : 'off'}
          enableZoomGesture
        />
      </View>
      {!live && <Viewfinder color={tone} live={focused && foreground && !paused} caught={caught} />}
    </Box>
  )
}
