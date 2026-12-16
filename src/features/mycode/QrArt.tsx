import { useId, useMemo } from 'react'
import { View } from 'react-native'
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated'
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg'
import { qrPaths, type Shape } from './qrPath'
import type { Theme } from './themes'

const QUIET = 3

export function QrArt({
  value,
  size,
  theme,
  shape,
  plate,
  animate,
  getRef,
}: {
  value: string
  size: number
  theme: Theme
  shape: Shape
  plate?: boolean
  animate?: boolean
  getRef?: (ref: any) => void
}) {
  const art = useMemo(() => qrPaths(value, shape), [value, shape])
  const id = `ink${useId().replace(/\W/g, '')}`
  const quiet = plate ? QUIET : 0
  const box = `${-quiet} ${-quiet} ${art.size + quiet * 2} ${art.size + quiet * 2}`

  const ink = (
    <Defs>
      <LinearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={art.size} y2={art.size}>
        <Stop offset="0" stopColor={theme.from} />
        <Stop offset="1" stopColor={theme.to} />
      </LinearGradient>
    </Defs>
  )
  const eyes = (
    <>
      <Path d={art.frames} fill={`url(#${id})`} fillRule="evenodd" />
      <Path d={art.pupils} fill={`url(#${id})`} />
    </>
  )

  if (!animate) {
    return (
      <Svg ref={getRef} width={size} height={size} viewBox={box}>
        {ink}
        {plate && <Rect x={-quiet} y={-quiet} width="100%" height="100%" fill="#FFFFFF" />}
        {eyes}
        <Path d={art.rings.join('')} fill={`url(#${id})`} />
      </Svg>
    )
  }

  const layers = [eyes, ...art.rings.map((d) => <Path key="ring" d={d} fill={`url(#${id})`} />)]

  return (
    <View key={`${value}${shape}${theme.id}`} style={{ width: size, height: size }}>
      {layers.map((layer, i) => (
        <Animated.View
          key={i}
          entering={FadeIn.delay(i * 70).duration(260).reduceMotion(ReduceMotion.System)}
          style={{ position: 'absolute' }}
        >
          <Svg width={size} height={size} viewBox={box}>
            {ink}
            {layer}
          </Svg>
        </Animated.View>
      ))}
    </View>
  )
}
