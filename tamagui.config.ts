import { createAnimations } from '@tamagui/animations-react-native'
import { createFont, createTamagui, createTokens } from '@tamagui/core'
import { palettes } from './src/ui/palette'

const scale = { 0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 7: 32, 8: 40, 9: 48, 10: 64 }

const tokens = createTokens({
  space: scale,
  size: scale,
  radius: { 0: 0, 1: 8, 2: 12, 3: 16, 4: 20, 5: 28, 6: 999 },
  zIndex: { 0: 0, 1: 10, 2: 20 },
  color: { white: '#ffffff', black: '#000000' },
})

const font = (family: string) =>
  createFont({
    family,
    size: { 1: 12, 2: 13, 3: 15, 4: 17, 5: 22, 6: 28, 7: 34, 8: 44 },
    lineHeight: { 1: 16, 2: 18, 3: 22, 4: 24, 5: 28, 6: 34, 7: 40, 8: 50 },
    weight: { 4: '400' },
    letterSpacing: { 4: 0 },
  })

const config = createTamagui({
  defaultFont: 'body',
  fonts: {
    body: font('System'),
    heading: font('SpaceGrotesk_700Bold'),
    medium: font('SpaceGrotesk_500Medium'),
  },
  tokens,
  themes: palettes,
  animations: createAnimations({ quick: { type: 'spring', damping: 20, stiffness: 300, mass: 0.8 } }),
})

type AppConfig = typeof config
declare module '@tamagui/core' {
  // Tamagui's way of typing the config: the interface must be empty.
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface TamaguiCustomConfig extends AppConfig {}
}

export default config
