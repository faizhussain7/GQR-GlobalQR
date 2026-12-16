export const THEMES = [
  { id: 'ink', name: 'Ink', from: '#0B0C0F', to: '#0B0C0F', page: '#FFFFFF', glow: '#C8F751', haze: '#7BE495' },
  { id: 'lime', name: 'Forest', from: '#064E3B', to: '#14532D', page: '#F1FBD9', glow: '#C8F751', haze: '#34D399' },
  { id: 'ocean', name: 'Ocean', from: '#0C4A9E', to: '#075985', page: '#E6F4FF', glow: '#38BDF8', haze: '#818CF8' },
  { id: 'violet', name: 'Violet', from: '#4C1D95', to: '#86198F', page: '#F4EDFF', glow: '#C084FC', haze: '#F0ABFC' },
  { id: 'sunset', name: 'Sunset', from: '#9A3412', to: '#9D174D', page: '#FFF1E8', glow: '#FB923C', haze: '#F472B6' },
  { id: 'rose', name: 'Rose', from: '#9F1239', to: '#881337', page: '#FFEDF1', glow: '#FB7185', haze: '#FDBA74' },
] as const

export type ThemeId = (typeof THEMES)[number]['id']
export type Theme = (typeof THEMES)[number]

export const themeOf = (id?: string): Theme => THEMES.find((theme) => theme.id === id) ?? THEMES[0]
