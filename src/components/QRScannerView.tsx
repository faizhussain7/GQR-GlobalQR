import * as Haptics from 'expo-haptics'
import { useFocusEffect } from 'expo-router'
import { ScanLine } from 'lucide-react-native'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Linking, StyleSheet, useWindowDimensions } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated'
import Svg, { Path } from 'react-native-svg'
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  useFrameProcessor,
} from 'react-native-vision-camera'
import { useRunOnJS } from 'react-native-worklets-core'
import { scanFrame } from '../../modules/zxing'
import { palettes } from '../ui/palette'
import { Body, Box, Button, Label, Title } from '../ui/primitives'

const { accent } = palettes.dark
const RADIUS = 32
const ARM = 36
const SCAN_INTERVAL_MS = 125

const roundedSquare = (x: number, y: number, s: number, r: number) =>
  `M${x + r} ${y}H${x + s - r}A${r} ${r} 0 0 1 ${x + s} ${y + r}V${y + s - r}A${r} ${r} 0 0 1 ${x + s - r} ${y + s}` +
  `H${x + r}A${r} ${r} 0 0 1 ${x} ${y + s - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`

const corners = (x: number, y: number, s: number, r: number) =>
  `M${x} ${y + r + ARM}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}H${x + r + ARM}` +
  `M${x + s - r - ARM} ${y}H${x + s - r}A${r} ${r} 0 0 1 ${x + s} ${y + r}V${y + r + ARM}` +
  `M${x + s} ${y + s - r - ARM}V${y + s - r}A${r} ${r} 0 0 1 ${x + s - r} ${y + s}H${x + s - r - ARM}` +
  `M${x + r + ARM} ${y + s}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + s - r}V${y + s - r - ARM}`

function Viewfinder() {
  const { width, height } = useWindowDimensions()
  const [box, setBox] = useState({ width, height })
  const size = Math.min(box.width * 0.72, box.height * 0.5, 320)
  const x = (box.width - size) / 2
  const y = (box.height - size) / 2 - 24

  const reduceMotion = useReducedMotion()
  const sweep = useSharedValue(0)
  useEffect(() => {
    if (reduceMotion) return
    sweep.value = withRepeat(withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.quad) }), -1, true)
  }, [reduceMotion, sweep])
  const line = useAnimatedStyle(() => ({ transform: [{ translateY: 20 + sweep.value * (size - 40) }] }))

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
        <Path d={corners(x, y, size, RADIUS)} stroke={accent} strokeWidth={5} strokeLinecap="round" fill="none" />
      </Svg>
      <Animated.View
        style={[
          { position: 'absolute', top: y, left: x + 24, width: size - 48, height: 2, borderRadius: 2, backgroundColor: accent },
          line,
        ]}
      />
      <Box position="absolute" top={y + size + 24} left={0} right={0} alignItems="center">
        <Box backgroundColor="rgba(0,0,0,0.55)" borderRadius={999} paddingHorizontal={16} paddingVertical={8}>
          <Label color="white" fontSize={14}>
            Point at a QR code
          </Label>
        </Box>
      </Box>
    </Box>
  )
}

function Notice({ title, text, action }: { title: string; text: string; action?: { label: string; run: () => void } }) {
  return (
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
  )
}

export default function QRScannerView({
  onCodeScanned,
  torch,
}: {
  onCodeScanned: (code: string) => void
  torch: boolean
}) {
  const { hasPermission, requestPermission } = useCameraPermission()
  const device = useCameraDevice('back')
  const [focused, setFocused] = useState(true)
  const locked = useRef(false)

  useFocusEffect(
    useCallback(() => {
      locked.current = false
      setFocused(true)
      return () => setFocused(false)
    }, [])
  )

  const handleValue = (value: string) => {
    if (!focused || locked.current) return
    locked.current = true
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    onCodeScanned(value)
  }
  const onValue = useRunOnJS(handleValue, [focused, onCodeScanned])

  const frameProcessor = useFrameProcessor(
    (frame) => {
      'worklet'
      const state = global as unknown as { lastScanAt?: number }
      const now = performance.now()
      if (now - (state.lastScanAt ?? 0) < SCAN_INTERVAL_MS) return
      state.lastScanAt = now
      const [first] = scanFrame(frame)
      if (first) onValue(first.text)
    },
    [onValue]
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

  return (
    <Box flex={1} backgroundColor="black">
      <Camera
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={focused}
        pixelFormat="yuv"
        frameProcessor={frameProcessor}
        torch={torch && device.hasTorch ? 'on' : 'off'}
      />
      <Viewfinder />
    </Box>
  )
}
