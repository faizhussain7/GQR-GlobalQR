import { useFocusEffect, useRouter } from 'expo-router'
import * as ImagePicker from 'expo-image-picker'
import { StatusBar } from 'expo-status-bar'
import { Flashlight, FlashlightOff, Globe, History, ImageUp, QrCode, ScanQrCode, Shapes } from 'lucide-react-native'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Alert, Image } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { device } from '../../../../modules/device'
import { decodeImage } from '../../../../modules/zxing'
import QRScannerView from '../../../components/QRScannerView'
import { usePrefsStore } from '../../../store/usePrefsStore'
import { useScanStore } from '../../../store/useScanStore'
import { palettes } from '../../../ui/palette'
import { Box, Button, IconButton, Label, Row, Tappable } from '../../../ui/primitives'
import { parseQRCodeContent, type ParsedQRData } from '../../../utils/qrParser'
import { assess, type Verdict } from '../../../utils/safety'
import VerdictCard, { LEVELS } from '../../result/components/VerdictCard'

const GLASS = 'rgba(20,22,28,0.82)'

export default function ScannerScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const { setCurrentScan, addToHistory } = useScanStore()
  const count = useScanStore((s) => s.scanHistory.length)
  const [torch, setTorch] = useState(false)
  const [choices, setChoices] = useState<string[]>([])
  const [preview, setPreview] = useState<{ scan: ParsedQRData; verdict: Verdict } | null>(null)
  const ignored = useRef(new Set<string>())

  useFocusEffect(useCallback(() => () => setTorch(false), []))

  const show = (scan: ParsedQRData) => {
    setPreview(null)
    setCurrentScan(scan)
    addToHistory(scan)
    router.push('/result')
  }

  const handleCode = (code: string) => {
    const scan = parseQRCodeContent(code)
    const verdict = assess(scan, usePrefsStore.getState())
    if (verdict.level === 'clear') show(scan)
    else setPreview({ scan, verdict })
  }

  const dismiss = () => {
    if (preview) ignored.current.add(preview.scan.raw)
    setPreview(null)
  }

  const handleCodes = (codes: string[]) => {
    if (codes.length === 1) handleCode(codes[0])
    else setChoices(codes)
  }

  const accept = useCallback((code: string) => !ignored.current.has(code.trim()), [])

  const readImage = async (uri: string) => {
    try {
      const found = await decodeImage(uri)
      if (found.length) handleCodes([...new Set(found.map((code) => code.text))])
      else Alert.alert('No code found', 'Try a sharper photo with the whole code visible.')
    } catch {
      Alert.alert('Could not read that photo', 'Please choose another image.')
    }
  }

  const scanPhoto = async () => {
    try {
      const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] })
      if (!picked.canceled) await readImage(picked.assets[0].uri)
    } catch {
      Alert.alert('Could not open your photos', 'Please try again.')
    }
  }

  const shared = useRef(readImage)
  useEffect(() => {
    shared.current = readImage
  })
  useEffect(() => {
    device?.takeSharedImage().then((uri) => uri && shared.current(uri), () => {})
    const subscription = device?.addListener('onSharedImage', ({ uri }) => shared.current(uri))
    return () => subscription?.remove()
  }, [])

  const TorchIcon = torch ? FlashlightOff : Flashlight

  return (
    <Box flex={1} backgroundColor="#07080B">
      <StatusBar style="light" />
      <QRScannerView
        onCodesScanned={handleCodes}
        accept={accept}
        torch={torch}
        paused={choices.length > 0 || preview != null}
        tone={preview ? LEVELS[preview.verdict.level].color : undefined}
      />

      <Row position="absolute" top={insets.top + 12} left={20} right={20} justifyContent="space-between">
        <Row gap={4} backgroundColor={GLASS} borderRadius={999} paddingLeft={4} paddingRight={16} height={48}>
          <Image
            source={require('../../../../assets/logos/1-code-q/splash-dark.png')}
            style={{ width: 44, height: 44 }}
          />
          <Label color="white">GlobalQR</Label>
        </Row>
        <Row gap={8}>
          <IconButton Icon={ScanQrCode} label="Show my code" color="white" background={GLASS} onPress={() => router.push('/my-code')} />
          <IconButton Icon={Globe} label="Open browser" color="white" background={GLASS} onPress={() => router.push('/browser')} />
          <IconButton Icon={Shapes} label="Choose app icon" color="white" background={GLASS} onPress={() => router.push('/icons')} />
        </Row>
      </Row>

      <Row
        position="absolute"
        bottom={insets.bottom + 20}
        alignSelf="center"
        gap={8}
        padding={8}
        borderRadius={999}
        backgroundColor={GLASS}
      >
        <IconButton
          Icon={TorchIcon}
          label={torch ? 'Turn torch off' : 'Turn torch on'}
          size={56}
          color={torch ? palettes.dark.onAccent : 'white'}
          background={torch ? palettes.dark.accent : 'rgba(255,255,255,0.1)'}
          onPress={() => setTorch((on) => !on)}
        />
        <IconButton
          Icon={ImageUp}
          label="Scan from a photo"
          size={56}
          color="white"
          background="rgba(255,255,255,0.1)"
          onPress={scanPhoto}
        />
        <IconButton
          Icon={QrCode}
          label="Create a code"
          size={56}
          color="white"
          background="rgba(255,255,255,0.1)"
          onPress={() => router.push('/create')}
        />
        <Tappable
          flexDirection="row"
          alignItems="center"
          gap={8}
          height={56}
          paddingHorizontal={20}
          borderRadius={999}
          backgroundColor="white"
          role="button"
          onPress={() => router.push('/history')}
        >
          <History size={22} color="#0B0C0F" />
          <Label color="#0B0C0F">History{count ? ` · ${count}` : ''}</Label>
        </Tappable>
      </Row>

      {preview && (
        <Box position="absolute" left={16} right={16} bottom={insets.bottom + 16} gap={12} padding={12} borderRadius={32} backgroundColor="#121419">
          <VerdictCard verdict={preview.verdict} />
          <Button onPress={() => show(preview.scan)}>See details</Button>
          <Button kind="secondary" onPress={dismiss}>
            Keep scanning
          </Button>
        </Box>
      )}

      {choices.length > 0 && (
        <Box position="absolute" top={0} right={0} bottom={0} left={0} justifyContent="flex-end" backgroundColor="rgba(0,0,0,0.6)">
          <Box gap={12} padding={20} paddingBottom={insets.bottom + 20} borderTopLeftRadius={28} borderTopRightRadius={28} backgroundColor="#121419">
            <Label color="white">{choices.length} codes found. Which one?</Label>
            {choices.slice(0, 5).map((code) => (
              <Tappable
                key={code}
                padding={16}
                borderRadius={16}
                backgroundColor="#1C1F26"
                role="button"
                onPress={() => {
                  setChoices([])
                  handleCode(code)
                }}
              >
                <Label color="white" numberOfLines={2}>
                  {code}
                </Label>
              </Tappable>
            ))}
            <Button kind="secondary" onPress={() => setChoices([])}>
              Cancel
            </Button>
          </Box>
        </Box>
      )}
    </Box>
  )
}
