import { YStack, XStack, Text } from 'tamagui'
import { Button } from './ui/Button'
import { Pressable } from 'react-native'
import * as Haptics from 'expo-haptics'
import { useColorScheme } from 'react-native'
import { Camera as CameraIcon, Flashlight, FlashlightOff } from 'lucide-react-native'
import { MotiView } from 'moti'
import { useEffect, useMemo, useState } from 'react'
import { StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Camera, useCameraDevice, useCameraPermission, useCodeScanner } from 'react-native-vision-camera'

interface QRScannerViewProps {
  onCodeScanned: (code: string) => void
  isActive: boolean
}

export default function QRScannerView({ onCodeScanned, isActive }: QRScannerViewProps) {
  const colorScheme = useColorScheme()
  const isDark = colorScheme === 'dark'
  const [hasPermission, setHasPermission] = useState(false)
  const [torchEnabled, setTorchEnabled] = useState(false)
  const [lastScannedCode, setLastScannedCode] = useState<string>('')
  const [permissionDeniedCount, setPermissionDeniedCount] = useState(0)

  const { hasPermission: cameraPermission, requestPermission } = useCameraPermission()
  const device = useCameraDevice('back')

  useEffect(() => {
    if (cameraPermission) {
      setHasPermission(true)
    } else {
      requestPermission().then((granted: boolean) => {
        setHasPermission(granted)
        if (!granted) {
          setPermissionDeniedCount((prev) => prev + 1)
        }
      })
    }
  }, [cameraPermission, requestPermission])

  const codeScanner = useCodeScanner({
    codeTypes: ['qr', 'ean-13'],
    onCodeScanned: (codes) => {
      if (codes.length > 0 && codes[0]?.value && codes[0]!.value !== lastScannedCode) {
        const code = codes[0]!.value
        setLastScannedCode(code)
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
        onCodeScanned(code)
      }
    },
  })

  const toggleTorch = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    setTorchEnabled((prev) => !prev)
  }

  const palette = useMemo(
    () => ({
      background: isDark ? '#040711' : '#f8fafc',
      overlay: 'rgba(0, 0, 0, 0.8)',
      accent: '#3b82f6',
      neon: '#06b6d4',
      scanLine: '#22c55e',
      torchBg: 'rgba(255, 255, 255, 0.2)',
      text: isDark ? '#f8fafc' : '#1e293b',
      textSecondary: isDark ? '#94a3b8' : '#64748b',
      border: isDark ? '#334155' : '#e2e8f0',
    }),
    [isDark]
  )

  if (!device || !hasPermission) {
    return (
      <YStack flex={1} bg={palette.background} ai="center" jc="center">
        <Text color={palette.text} fontSize="$4" fontWeight="600">
          Camera Permission Required
        </Text>
        <Text color={palette.textSecondary} mt="$2" textAlign="center" px="$4">
          Please grant camera permission to scan QR codes
        </Text>
        {permissionDeniedCount > 0 && (
          <Button
            mt="$4"
            onPress={() => requestPermission()}
            variant="primary"
          >
            Request Permission Again
          </Button>
        )}
      </YStack>
    )
  }

  return (
    <YStack flex={1} bg="black">
      <Camera
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={isActive}
        codeScanner={codeScanner}
        torch={torchEnabled ? 'on' : 'off'}
      />

      {}
      <MotiView
        style={[StyleSheet.absoluteFill, styles.overlay]}
        from={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ type: 'timing', duration: 300 }}
      >
        {}
        <YStack style={[styles.topOverlay, { backgroundColor: palette.overlay }]} />

        {}
        <XStack style={[styles.leftOverlay, { backgroundColor: palette.overlay }]} />

        {}
        <XStack style={[styles.rightOverlay, { backgroundColor: palette.overlay }]} />

        {}
        <YStack style={[styles.bottomOverlay, { backgroundColor: palette.overlay }]} />

        {}
        <YStack style={[styles.scannerFrame, { borderColor: palette.accent }]}>
          {}
          <XStack style={styles.cornerTopLeft}>
            <YStack style={[styles.cornerLine, { backgroundColor: palette.accent }]} />
            <YStack style={[styles.cornerLine, { backgroundColor: palette.accent }]} />
          </XStack>
          <XStack style={styles.cornerTopRight}>
            <YStack style={[styles.cornerLine, { backgroundColor: palette.accent }]} />
            <YStack style={[styles.cornerLine, { backgroundColor: palette.accent }]} />
          </XStack>
          <XStack style={styles.cornerBottomLeft}>
            <YStack style={[styles.cornerLine, { backgroundColor: palette.accent }]} />
            <YStack style={[styles.cornerLine, { backgroundColor: palette.accent }]} />
          </XStack>
          <XStack style={styles.cornerBottomRight}>
            <YStack style={[styles.cornerLine, { backgroundColor: palette.accent }]} />
            <YStack style={[styles.cornerLine, { backgroundColor: palette.accent }]} />
          </XStack>

          {}
          <MotiView
            style={[styles.scanLine, { borderColor: palette.scanLine }]}
            from={{ top: 0 }}
            animate={{ top: 200 }}
            transition={{ type: 'timing', duration: 2000, loop: true, repeatReverse: false }}
          />
        </YStack>
      </MotiView>

      {}
      <SafeAreaView style={styles.torchContainer}>
        <Pressable onPress={toggleTorch} style={styles.torchButton}>
          {torchEnabled ? (
            <FlashlightOff size={24} color="white" />
          ) : (
            <Flashlight size={24} color="white" />
          )}
        </Pressable>
      </SafeAreaView>

      {}
      <SafeAreaView style={styles.cameraSwitchContainer}>
        <Pressable style={styles.cameraSwitchButton}>
          <CameraIcon size={24} color="white" />
        </Pressable>
      </SafeAreaView>
    </YStack>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '30%',
  },
  leftOverlay: {
    position: 'absolute',
    left: 0,
    top: '30%',
    bottom: '30%',
    width: '20%',
  },
  rightOverlay: {
    position: 'absolute',
    right: 0,
    top: '30%',
    bottom: '30%',
    width: '20%',
  },
  bottomOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '30%',
  },
  scannerFrame: {
    position: 'absolute',
    width: '60%',
    height: '40%',
    borderWidth: 2,
    borderRadius: 12,
    overflow: 'hidden',
  },
  cornerTopLeft: {
    position: 'absolute',
    top: -1,
    left: -1,
    width: 40,
    height: 40,
    borderTopWidth: 0,
    borderLeftWidth: 0,
  },
  cornerTopRight: {
    position: 'absolute',
    top: -1,
    right: -1,
    width: 40,
    height: 40,
  },
  cornerBottomLeft: {
    position: 'absolute',
    bottom: -1,
    left: -1,
    width: 40,
    height: 40,
  },
  cornerBottomRight: {
    position: 'absolute',
    bottom: -1,
    right: -1,
    width: 40,
    height: 40,
  },
  cornerLine: {
    position: 'absolute',
    width: 4,
    height: 20,
  },
  scanLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    borderBottomWidth: 2,
  },
  torchContainer: {
    position: 'absolute',
    bottom: 20,
    left: 20,
  },
  torchButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraSwitchContainer: {
    position: 'absolute',
    bottom: 20,
    right: 20,
  },
  cameraSwitchButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
})
