import { SpaceGrotesk_500Medium, SpaceGrotesk_700Bold, useFonts } from '@expo-google-fonts/space-grotesk'
import { TamaguiProvider } from '@tamagui/core'
import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { useEffect } from 'react'
import { useColorScheme } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import Intro from '../src/features/intro/Intro'
import { useScanStore } from '../src/store/useScanStore'
import { palettes } from '../src/ui/palette'
import { Toast } from '../src/ui/toast'
import config from '../tamagui.config'

SplashScreen.preventAutoHideAsync()

export default function RootLayout() {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light'
  const [loaded, error] = useFonts({ SpaceGrotesk_500Medium, SpaceGrotesk_700Bold })
  const loadHistory = useScanStore((s) => s.loadHistory)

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
        <Stack
          screenOptions={{
            headerShown: false,
            animation: 'slide_from_right',
            contentStyle: { backgroundColor: palettes[scheme].background },
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="result" options={{ animation: 'slide_from_bottom' }} />
          <Stack.Screen name="history" />
          <Stack.Screen name="icons" />
          <Stack.Screen name="create" />
          <Stack.Screen name="my-code" options={{ animation: 'fade' }} />
          <Stack.Screen name="browser" options={{ animation: 'slide_from_bottom' }} />
          <Stack.Screen name="browser-settings" />
        </Stack>
        <Intro />
        <Toast />
      </TamaguiProvider>
    </GestureHandlerRootView>
  )
}
