import {
  SensorType,
  useAnimatedSensor,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
} from 'react-native-reanimated'

const RANGE = 3.2

export function useGyroTilt() {
  'use no memo'
  const reduced = useReducedMotion()
  const gravity = useAnimatedSensor(SensorType.GRAVITY, { interval: 16 })
  const x = useSharedValue(0)
  const y = useSharedValue(0)
  const restX = useSharedValue(0)
  const restY = useSharedValue(0)
  const settled = useSharedValue(false)

  useFrameCallback(() => {
    'worklet'
    if (reduced) return
    const now = gravity.sensor.get()
    if (now.x === 0 && now.y === 0 && now.z === 0) return
    if (!settled.get()) {
      restX.set(now.x)
      restY.set(now.y)
      settled.set(true)
    }
    restX.set(restX.get() + (now.x - restX.get()) * 0.005)
    restY.set(restY.get() + (now.y - restY.get()) * 0.005)
    const toX = Math.max(-1, Math.min(1, (restX.get() - now.x) / RANGE))
    const toY = Math.max(-1, Math.min(1, (now.y - restY.get()) / RANGE))
    x.set(x.get() + (toX - x.get()) * 0.14)
    y.set(y.get() + (toY - y.get()) * 0.14)
  })

  return { x, y }
}
