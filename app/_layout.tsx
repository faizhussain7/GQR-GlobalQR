import { TamaguiProvider } from '@tamagui/core'
import config from '../tamagui.config'
import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useColorScheme } from 'react-native'

export default function RootLayout() {
  const colorScheme = useColorScheme()
  
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <TamaguiProvider config={config} defaultTheme={colorScheme}>
        <Stack
          screenOptions={{
            headerShown: false,
            animation: "fade_from_bottom",
            gestureEnabled: true,
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="result" />
          <Stack.Screen name="history" />
          <Stack.Screen name="icons" />
        </Stack>
      </TamaguiProvider>
    </GestureHandlerRootView>
  );
}
