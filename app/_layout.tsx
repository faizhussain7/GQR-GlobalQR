import { SpaceGrotesk_500Medium, SpaceGrotesk_700Bold, useFonts } from '@expo-google-fonts/space-grotesk'
import { TamaguiProvider, Theme } from '@tamagui/core'
import { Stack, useIsFocused } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { useEffect, type ReactNode } from 'react'
import { Appearance, Platform, useColorScheme } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SharedTransitionBoundary } from 'react-native-reanimated'
import Intro from '../src/features/intro/Intro'
import { useShortcutSync } from '../src/features/shortcuts/useShortcutSync'
import { usePrefsStore } from '../src/store/usePrefsStore'
import { useScanStore } from '../src/store/useScanStore'
import { DialogHost } from '../src/ui/dialog'
import { palettes } from '../src/ui/palette'
import { Toast } from '../src/ui/toast'
import config from '../tamagui.config'

SplashScreen.preventAutoHideAsync()

const PUSH = Platform.OS === 'android' ? 'ios_from_right' : 'default'

function ScreenBoundary({ children }: { children: ReactNode }) {
  return <SharedTransitionBoundary isActive={useIsFocused()}>{children}</SharedTransitionBoundary>
}

function ShortcutSync() {
  useShortcutSync()
  return null
}

export default function RootLayout() {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light'
  const [loaded, error] = useFonts({ SpaceGrotesk_500Medium, SpaceGrotesk_700Bold })
  const loadHistory = useScanStore((s) => s.loadHistory)
  const theme = usePrefsStore((s) => s.theme)

  useEffect(() => {
    Appearance.setColorScheme?.(theme === 'system' ? 'unspecified' : theme)
  }, [theme])

  useEffect(() => {
    loadHistory()
  }, [loadHistory])

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync()
  }, [loaded, error])

  if (!loaded && !error) return null

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <TamaguiProvider config={config} defaultTheme={scheme}>
        <Theme name={scheme}>
          <Stack
            screenLayout={({ children }) => <ScreenBoundary>{children}</ScreenBoundary>}
            screenOptions={{
              headerShown: false,
              animation: PUSH,
              contentStyle: { backgroundColor: palettes[scheme].background },
            }}
          >
            <Stack.Screen name="index" />
            <Stack.Screen name="shortcut" options={{ animation: 'none' }} />
            <Stack.Screen name="shortcuts" />
            <Stack.Screen
              name="result"
              options={({ route }) => ({
                animation: (route.params as { from?: string } | undefined)?.from === 'history' ? 'fade' : 'fade_from_bottom',
              })}
            />
            <Stack.Screen name="history" />
            <Stack.Screen name="settings" />
            <Stack.Screen name="create" />
            <Stack.Screen name="my-code" options={{ animation: 'fade' }} />
            <Stack.Screen name="browser" options={{ animation: 'slide_from_bottom' }} />
            <Stack.Screen name="browser-settings" />
          </Stack>
          <ShortcutSync />
          <Intro />
          <DialogHost />
          <Toast />
        </Theme>
      </TamaguiProvider>
    </GestureHandlerRootView>
  )
}
