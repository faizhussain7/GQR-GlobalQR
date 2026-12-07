import { useColorScheme } from 'react-native'
import { useTheme as useTamaguiTheme } from 'tamagui'
import { colors } from './colors'


export function useColorMode() {
  const colorScheme = useColorScheme()
  return colorScheme === 'dark' ? 'dark' : 'light'
}


export function useTheme() {
  return useTamaguiTheme()
}


export const useThemedColors = () => {
  const colorScheme = useColorScheme()
  const isDark = colorScheme === 'dark'
  
  return {
    
    background: isDark ? colors.backgroundDark : colors.background,
    backgroundDark: colors.backgroundDark,
    surface: isDark ? colors.surfaceDark : colors.surface,
    surfaceDark: colors.surfaceDark,
    
    
    border: isDark ? colors.borderDark : colors.border,
    borderDark: colors.borderDark,
    
    
    textPrimary: isDark ? colors.textPrimaryDark : colors.textPrimary,
    textPrimaryDark: colors.textPrimaryDark,
    textSecondary: isDark ? colors.textSecondaryDark : colors.textSecondary,
    textSecondaryDark: colors.textSecondaryDark,
    textMuted: isDark ? colors.textMutedDark : colors.textMuted,
    textMutedDark: colors.textMutedDark,
    textAccentDetail: colors.accentBlue,
    textEmptyState: isDark ? colors.textMutedDark : colors.textMuted,
    
    
    controlBorder: isDark ? colors.borderDark : colors.border,
    surfaceControl: isDark ? colors.surfaceDark : colors.surface,
    
    
    accentBlue: colors.accentBlue,
    accentPurple: colors.accentPurple,
    accentPink: colors.accentPink,
    accentRed: colors.accentRed,
    accentOrange: colors.accentOrange,
    accentGreen: colors.accentGreen,
    accentCyan: colors.accentCyan,
    
    
    qrUPI: colors.qrUPI,
    qrURL: colors.qrURL,
    qrWIFI: colors.qrWIFI,
    qrVCARD: colors.qrVCARD,
    qrEMAIL: colors.qrEMAIL,
    qrPHONE: colors.qrPHONE,
    qrTEXT: colors.qrTEXT,
  }
}


export const themeColorTokens = {
  light: {
    background: colors.background,
    surface: colors.surface,
    border: colors.border,
    textPrimary: colors.textPrimary,
    textSecondary: colors.textSecondary,
    textMuted: colors.textMuted,
  },
  dark: {
    background: colors.backgroundDark,
    surface: colors.surfaceDark,
    border: colors.borderDark,
    textPrimary: colors.textPrimaryDark,
    textSecondary: colors.textSecondaryDark,
    textMuted: colors.textMutedDark,
  },
}
