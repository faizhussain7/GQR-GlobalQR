import { createTamagui } from '@tamagui/core'
import { createInterFont } from '@tamagui/font-inter'
import { shorthands } from '@tamagui/shorthands'
import { themes, tokens } from '@tamagui/themes'


const headingFont = createInterFont({
  size: {
    1: 12,
    2: 14,
    3: 16,
    4: 18,
    5: 20,
    6: 24,
    7: 30,
    8: 36,
    9: 48,
  },
  weight: {
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
})

const bodyFont = createInterFont({
  size: {
    1: 12,
    2: 14,
    3: 16,
    4: 18,
    5: 20,
    6: 24,
    7: 30,
    8: 36,
    9: 48,
  },
  weight: {
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
})


export const gqrTokens = {
  color: {
    primary1: '#000000',
    primary2: '#1a1a2e',
    primary3: '#16213e',
    primary4: '#0f3460',
    primary5: '#2e4057',
    primary6: '#485460',
    primary7: '#808e9b',
    primary8: '#b8c5d1',
    primary9: '#e4e4eb',
    primary10: '#ffffff',
    
    accentBlue: '#3b82f6',
    accentPurple: '#8b5cf6',
    accentPink: '#ec4899',
    accentRed: '#ef4444',
    accentOrange: '#f97316',
    accentGreen: '#22c55e',
    accentCyan: '#06b6d4',
    
    success: '#22c55e',
    warning: '#f59e0b',
    error: '#ef4444',
    info: '#3b82f6',
    
    qrUPI: '#22c55e',
    qrURL: '#3b82f6',
    qrWIFI: '#f97316',
    qrVCARD: '#ec4899',
    qrEMAIL: '#ef4444',
    qrPHONE: '#06b6d4',
    qrTEXT: '#6b7280',
  },
  
  spacing: {
    0: 0,
    0.5: 2,
    1: 4,
    1.5: 6,
    2: 8,
    2.5: 10,
    3: 12,
    3.5: 14,
    4: 16,
    5: 20,
    6: 24,
    7: 28,
    8: 32,
    9: 36,
    10: 40,
    12: 48,
    14: 56,
    16: 64,
    20: 80,
    24: 96,
  },
  
  radius: {
    0: 0,
    1: 2,
    2: 4,
    3: 6,
    4: 8,
    5: 12,
    6: 16,
    7: 24,
    8: 32,
    9: 48,
    10: 999,
  },
}


export const config = createTamagui({
  defaultFont: 'body',
  fonts: {
    body: bodyFont,
    heading: headingFont,
  },
  themes,
  tokens: {
    ...tokens,
    ...gqrTokens,
  },
  shorthands,
})

type AppConfig = typeof config
declare module '@tamagui/core' {
  interface TamaguiCustomConfig extends AppConfig {}
}

export default config
