import { useFocusEffect, useRouter } from 'expo-router'
import * as ImagePicker from 'expo-image-picker'
import { StatusBar } from 'expo-status-bar'
import { Flashlight, FlashlightOff, Globe, History, ImageUp, Shapes } from 'lucide-react-native'
import { useCallback, useState } from 'react'
import { Alert, Image } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { decodeImage } from '../../../../modules/zxing'
import QRScannerView from '../../../components/QRScannerView'
import { useScanStore } from '../../../store/useScanStore'
import { palettes } from '../../../ui/palette'
import { Box, IconButton, Label, Row, Tappable } from '../../../ui/primitives'
import { parseQRCodeContent } from '../../../utils/qrParser'

const GLASS = 'rgba(20,22,28,0.82)'

export default function ScannerScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const { setCurrentScan, addToHistory } = useScanStore()
  const count = useScanStore((s) => s.scanHistory.length)
  const [torch, setTorch] = useState(false)

  useFocusEffect(useCallback(() => () => setTorch(false), []))

  const handleCode = (code: string) => {
    const parsed = parseQRCodeContent(code)
    setCurrentScan(parsed)
    addToHistory(parsed)
    router.push('/result')
  }

  const scanPhoto = async () => {
    try {
      const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] })
      if (picked.canceled) return
      const [first] = await decodeImage(picked.assets[0].uri)
      if (first) handleCode(first.text)
      else Alert.alert('No code found', 'Try a sharper photo with the whole code visible.')
    } catch {
      Alert.alert('Could not read that photo', 'Please choose another image.')
    }
  }

  const TorchIcon = torch ? FlashlightOff : Flashlight

  return (
    <Box flex={1} backgroundColor="#07080B">
      <StatusBar style="light" />
      <QRScannerView onCodeScanned={handleCode} torch={torch} />

      <Row position="absolute" top={insets.top + 12} left={20} right={20} justifyContent="space-between">
        <Row gap={4} backgroundColor={GLASS} borderRadius={999} paddingLeft={4} paddingRight={16} height={48}>
          <Image
            source={require('../../../../assets/logos/1-code-q/splash-dark.png')}
            style={{ width: 44, height: 44 }}
          />
          <Label color="white">GlobalQR</Label>
        </Row>
        <Row gap={8}>
          <IconButton Icon={Globe} label="Open browser" color="white" background={GLASS} onPress={() => router.push('/browser')} />
          <IconButton Icon={Shapes} label="Choose app icon" color="white" background={GLASS} onPress={() => router.push('/icons')} />
        </Row>
      </Row>

      <Row
        position="absolute"
        bottom={insets.bottom + 20}
        alignSelf="center"
        gap={12}
        padding={8}
        borderRadius={999}
        backgroundColor={GLASS}
      >
        <IconButton
          Icon={TorchIcon}
          label={torch ? 'Turn torch off' : 'Turn torch on'}
          size={64}
          color={torch ? palettes.dark.onAccent : 'white'}
          background={torch ? palettes.dark.accent : 'rgba(255,255,255,0.1)'}
          onPress={() => setTorch((on) => !on)}
        />
        <IconButton
          Icon={ImageUp}
          label="Scan from a photo"
          size={64}
          color="white"
          background="rgba(255,255,255,0.1)"
          onPress={scanPhoto}
        />
        <Tappable
          flexDirection="row"
          alignItems="center"
          gap={8}
          height={64}
          paddingHorizontal={24}
          borderRadius={999}
          backgroundColor="white"
          role="button"
          onPress={() => router.push('/history')}
        >
          <History size={22} color="#0B0C0F" />
          <Label color="#0B0C0F">History{count ? ` · ${count}` : ''}</Label>
        </Tappable>
      </Row>
    </Box>
  )
}
