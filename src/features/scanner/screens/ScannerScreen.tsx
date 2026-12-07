import QRScannerView from '../../../components/QRScannerView'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { useScanStore } from '../../../store/useScanStore'
import { parseQRCodeContent } from '../../../utils/qrParser'
import { YStack, XStack, Text } from 'tamagui'
import { useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { QrCode, Scan, History, Palette } from 'lucide-react-native'
import { MotiView } from 'moti'
import { useEffect } from 'react'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

export default function ScannerScreen() {
  const router = useRouter()
  const { setCurrentScan, addToHistory, setIsScanning, loadHistory } = useScanStore()
  const insets = useSafeAreaInsets()

  useEffect(() => {
    loadHistory()
    setIsScanning(true)
    return () => setIsScanning(false)
  }, [loadHistory, setIsScanning])

  const handleCodeScanned = (code: string) => {
    setIsScanning(false)
    const parsedData = parseQRCodeContent(code)
    setCurrentScan(parsedData)
    addToHistory(parsedData)
    router.push('/result')
  }

  const handleHistoryPress = () => router.push('/history')

  return (
    <YStack f={1} bg="$background" ai="center">
      <StatusBar style="auto" />
      
      {}
      <MotiView
        from={{ opacity: 0, translateY: -30 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: 'timing', duration: 500 }}
        style={{ width: '100%', paddingTop: insets.top }}
      >
        <Card variant="default" padding="md">
          <XStack ai="center" jc="space-between" px="$4" py="$3">
            <XStack ai="center" gap="$3">
              <YStack
                w={40}
                h={40}
                br="$10"
                ai="center"
                jc="center"
                bg="$primary2"
              >
                <QrCode size={20} color="$accentBlue" />
              </YStack>
              <YStack gap="$1">
                <Text fontSize="$4" fontWeight="600" color="$textPrimary">
                  Global QR
                </Text>
                <Text fontSize="$2" color="$textSecondary">
                  Fast & secure scanning
                </Text>
              </YStack>
            </XStack>
            
            <XStack>
              <Button
                variant="ghost"
                size="sm"
                onPress={() => router.push('/icons')}
                leftIcon={<Palette size={18} color="$accentBlue" />}
              />
              <Button
                variant="ghost"
                size="sm"
                onPress={handleHistoryPress}
                leftIcon={<History size={18} color="$accentBlue" />}
              />
            </XStack>
          </XStack>
        </Card>
      </MotiView>

      {}
      <YStack f={1} w="100%">
        <QRScannerView onCodeScanned={handleCodeScanned} isActive={true} />
      </YStack>

      {}
      <MotiView
        from={{ opacity: 0, translateY: 30 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: 'timing', duration: 500, delay: 200 }}
        style={{ width: '100%', paddingBottom: insets.bottom }}
      >
        <Card variant="default" padding="md">
          <XStack ai="center" gap="$3" px="$4" py="$3">
            <YStack
              w={36}
              h={36}
              br="$10"
              ai="center"
              jc="center"
              bg="$primary2"
            >
              <Scan size={18} color="$accentBlue" />
            </YStack>
            <YStack gap="$1">
              <Text fontSize="$3" fontWeight="600" color="$accentBlue">
                Supports UPI, URLs, Wi-Fi & More
              </Text>
              <Text fontSize="$2" color="$textSecondary">
                Align code within frame for instant scanning
              </Text>
            </YStack>
          </XStack>
        </Card>
      </MotiView>
    </YStack>
  )
}
