import { useColorScheme } from 'react-native'

const light = {
  background: '#F4F4EF',
  color: '#0B0C0F',
  surface: '#FFFFFF',
  raised: '#EAEAE3',
  line: '#DEDED6',
  muted: '#5C5F66',
  ink: '#0B0C0F',
  onInk: '#FFFFFF',
  accent: '#C8F751',
  onAccent: '#0B0C0F',
  danger: '#C4302B',
}

const dark: typeof light = {
  background: '#07080B',
  color: '#F5F6F1',
  surface: '#121419',
  raised: '#1C1F26',
  line: '#272B33',
  muted: '#9BA0AA',
  ink: '#F5F6F1',
  onInk: '#0B0C0F',
  accent: '#C8F751',
  onAccent: '#0B0C0F',
  danger: '#FF6B66',
}

export const palettes = { light, dark }

export function usePalette() {
  return palettes[useColorScheme() === 'dark' ? 'dark' : 'light']
}
