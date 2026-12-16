import * as Clipboard from 'expo-clipboard'
import { File, Paths } from 'expo-file-system'
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router'
import * as ImagePicker from 'expo-image-picker'
import { StatusBar } from 'expo-status-bar'
import { ClipboardPaste, Flashlight, FlashlightOff, Globe, Grid2x2Plus, History, ImageUp, ListChecks, QrCode, ScanEye, ScanQrCode, type LucideIcon } from 'lucide-react-native'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ActivityIndicator, BackHandler, Image } from 'react-native'
import Animated, { FadeInUp } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { device } from '../../../../modules/device'
import { decodeImage, type LiveCode } from '../../../../modules/zxing'
import QRScannerView from '../../../components/QRScannerView'
import { usePrefsStore } from '../../../store/usePrefsStore'
import { useScanStore } from '../../../store/useScanStore'
import { Pop, rise } from '../../../ui/motion'
import { palettes } from '../../../ui/palette'
import { Dock, GLASS } from '../../../ui/Dock'
import { Sheet } from '../../../ui/Sheet'
import { Ticker } from '../../../ui/Ticker'
import { Box, Button, Label, Row, Tappable } from '../../../ui/primitives'
import { isSecretCode, parseQRCodeContent, type ParsedQRData } from '../../../utils/qrParser'
import { assess, type Verdict } from '../../../utils/safety'
import VerdictCard, { LEVELS } from '../../result/components/VerdictCard'
import { showDialog } from '../../../ui/dialog'
import { BatchPanel } from '../BatchPanel'
import { LensOverlay } from '../LensOverlay'

function QuickAction({
  Icon,
  label,
  on,
  onPress,
}: {
  Icon: LucideIcon
  label: string
  on?: boolean
  onPress: () => void
}) {
  const tone = on ? palettes.dark.onAccent : 'white'
  return (
    <Tappable
      flexDirection="row"
      alignItems="center"
      gap={6}
      height={36}
      paddingHorizontal={14}
      borderRadius={999}
      backgroundColor={(on ? palettes.dark.accent : GLASS) as any}
      role="button"
      aria-selected={on}
      onPress={onPress}
    >
      <Icon size={15} color={tone} />
      <Label fontSize={13} color={tone as any}>
        {label}
      </Label>
    </Tappable>
  )
}

export default function ScannerScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const setCurrentScan = useScanStore((s) => s.setCurrentScan)
  const addToHistory = useScanStore((s) => s.addToHistory)
  const count = useScanStore((s) => s.scanHistory.length)
  const [torch, setTorch] = useState(false)
  const [choices, setChoices] = useState<string[]>([])
  const [preview, setPreview] = useState<{ scan: ParsedQRData; verdict: Verdict } | null>(null)
  const [caught, setCaught] = useState(false)
  const [batch, setBatch] = useState<string[] | null>(null)
  const [reading, setReading] = useState(false)
  const [live, setLive] = useState<LiveCode[] | null>(null)
  const opening = useRef<ReturnType<typeof setTimeout>>(undefined)
  const ignored = useRef(new Set<string>())

  useEffect(() => () => clearTimeout(opening.current), [])

  useFocusEffect(
    useCallback(
      () => () => {
        setTorch(false)
        setLive((codes) => codes && [])
      },
      []
    )
  )

  const onLive = useCallback((codes: LiveCode[]) => setLive((list) => list && codes), [])

  const show = (scan: ParsedQRData) => {
    setPreview(null)
    setCurrentScan(scan)
    if (usePrefsStore.getState().saveScans) addToHistory(scan)
    router.push('/result')
  }

  const handleCode = (code: string) => {
    const scan = parseQRCodeContent(code)
    const verdict = assess(scan, usePrefsStore.getState())
    if (verdict.level !== 'clear') {
      setPreview({ scan, verdict })
      return
    }
    setCaught(true)
    opening.current = setTimeout(() => {
      setCaught(false)
      show(scan)
    }, 240)
  }

  const dismiss = () => {
    if (preview) ignored.current.add(preview.scan.raw)
    setPreview(null)
  }

  const collect = (codes: string[]) => {
    const fresh = codes.map((code) => code.trim()).filter((code) => !isSecretCode(code) && !batch?.includes(code))
    if (!fresh.length) return
    if (usePrefsStore.getState().saveScans) fresh.forEach((code) => addToHistory(parseQRCodeContent(code)))
    setBatch((list) => list && [...list, ...fresh.filter((code) => !list.includes(code))])
  }

  const handleCodes = (codes: string[]) => {
    if (batch) return collect(codes)
    if (codes.length === 1) handleCode(codes[0])
    else setChoices(codes)
  }

  const endBatch = (then?: () => void) => {
    const end = () => {
      setBatch(null)
      then?.()
    }
    if (!batch?.length) return end()
    showDialog('End this batch?', 'The list is cleared. Scans saved to history stay there.', [
      { text: 'Keep scanning', style: 'cancel' },
      { text: 'End batch', style: 'destructive', onPress: end },
    ])
  }

  const toggleLive = () => {
    if (live) return setLive(null)
    endBatch(() => {
      setPreview(null)
      setChoices([])
      setLive([])
    })
  }

  const toggleBatch = () => {
    if (batch) return endBatch()
    setLive(null)
    setBatch([])
  }

  const back = () => {
    if (preview) dismiss()
    else if (choices.length) setChoices([])
    else if (live) setLive(null)
    else if (batch) endBatch()
    else return false
    return true
  }
  const onBack = useRef(back)
  useEffect(() => {
    onBack.current = back
  })
  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => onBack.current())
      return () => subscription.remove()
    }, [])
  )

  const accept = useCallback(
    (code: string) => !ignored.current.has(code.trim()) && !batch?.includes(code.trim()),
    [batch]
  )

  const readImage = async (uri: string) => {
    setReading(true)
    try {
      const found = await decodeImage(uri)
      if (router.canDismiss()) router.dismissAll()
      if (found.length) handleCodes([...new Set(found.map((code) => code.text))])
      else showDialog('No code found', 'Try a sharper photo with the whole code visible.')
    } catch {
      showDialog('Could not read that photo', 'Please choose another image.')
    } finally {
      setReading(false)
    }
  }

  const paste = async () => {
    try {
      if (await Clipboard.hasImageAsync()) {
        const image = await Clipboard.getImageAsync({ format: 'png' })
        if (image) {
          const file = new File(Paths.cache, 'pasted.png')
          if (!file.exists) file.create()
          file.write(image.data.slice(image.data.indexOf(',') + 1), { encoding: 'base64' })
          await readImage(file.uri)
          return
        }
      }
      const text = (await Clipboard.getStringAsync()).trim()
      if (text) handleCodes([text])
      else showDialog('Nothing to paste', 'Copy a screenshot, a picture of a code or its text first.')
    } catch {
      showDialog('Could not paste', 'Please try again.')
    }
  }

  const scanPhoto = async () => {
    try {
      const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] })
      if (!picked.canceled) await readImage(picked.assets[0].uri)
    } catch {
      showDialog('Could not open your photos', 'Please try again.')
    }
  }

  const shared = useRef(readImage)
  useEffect(() => {
    shared.current = readImage
  })
  useEffect(() => {
    device?.takeSharedImage().then(
      (uri) => {
        if (uri) shared.current(uri)
      },
      () => {}
    )
    const subscription = device?.addListener('onSharedImage', ({ uri }) => shared.current(uri))
    return () => subscription?.remove()
  }, [])

  const { action } = useLocalSearchParams<{ action?: string }>()
  const fromShortcut = useRef(scanPhoto)
  useEffect(() => {
    fromShortcut.current = scanPhoto
  })
  useEffect(() => {
    if (!action) return
    const timer = setTimeout(() => {
      router.setParams({ action: undefined })
      if (action === 'torch') setTorch(true)
      if (action === 'photo') fromShortcut.current()
    }, 450)
    return () => clearTimeout(timer)
  }, [action, router])

  const TorchIcon = torch ? FlashlightOff : Flashlight

  return (
    <Box flex={1} backgroundColor="#07080B">
      <StatusBar style="light" />
      <QRScannerView
        onCodesScanned={handleCodes}
        accept={accept}
        torch={torch}
        continuous={batch != null}
        onLive={live ? onLive : undefined}
        paused={caught || choices.length > 0 || preview != null}
        caught={caught}
        tone={preview ? LEVELS[preview.verdict.level].color : undefined}
      />

      {live && <LensOverlay codes={live} onOpen={show} />}

      <Animated.View
        entering={FadeInUp.duration(260)}
        style={{ position: 'absolute', top: insets.top + 12, left: 20, right: 20 }}
      >
        <Row justifyContent="space-between">
          <Row gap={4} backgroundColor={GLASS} borderRadius={999} paddingLeft={4} paddingRight={16} height={48}>
            <Image source={require('../../../../assets/logos/1-code-q/splash-dark.png')} style={{ width: 44, height: 44 }} />
            <Label color="white">GlobalQR</Label>
          </Row>
          <Dock
            height={50}
            color={GLASS}
            captionsFrom={380}
            items={(
              [
                [ScanQrCode, 'Show my code', '/my-code', 'My code'],
                [Globe, 'Open browser', '/browser', 'Browser'],
                [Grid2x2Plus, 'Icons and shortcuts', '/shortcuts', 'Icons'],
              ] as const
            ).map(([Icon, label, route, caption]) => ({
              label,
              caption,
              pad: 16,
              onPress: () => router.push(route),
              children: <Icon size={18} color="white" />,
            }))}
          />
        </Row>
      </Animated.View>

      <Box position="absolute" top={insets.top + 72} left={20} right={20}>
        <Row gap={8} justifyContent="flex-end">
          <QuickAction Icon={ClipboardPaste} label="Paste" onPress={paste} />
          <QuickAction Icon={ScanEye} label="Live" on={live != null} onPress={toggleLive} />
          <QuickAction Icon={ListChecks} label="Batch" on={batch != null} onPress={toggleBatch} />
        </Row>
      </Box>

      {reading && (
        <Box position="absolute" top={0} bottom={0} left={0} right={0} alignItems="center" justifyContent="center">
          <Row gap={10} paddingHorizontal={20} height={52} borderRadius={999} backgroundColor={GLASS}>
            <ActivityIndicator color="white" />
            <Label color="white">Reading image…</Label>
          </Row>
        </Box>
      )}

      {batch && (
        <BatchPanel
          codes={batch}
          bottom={insets.bottom}
          torch={torch}
          onTorch={() => setTorch((on) => !on)}
          onPhoto={scanPhoto}
          onClose={() => endBatch()}
        />
      )}

      {!batch && (
      <Animated.View
        entering={rise(2)}
        pointerEvents="box-none"
        style={{ position: 'absolute', bottom: insets.bottom + 20, left: 0, right: 0, alignItems: 'center' }}
      >
        <Dock
          height={64}
          color={GLASS}
          captionsFrom={350}
          items={[
            {
              label: torch ? 'Turn torch off' : 'Turn torch on',
              pad: 21,
              caption: 'Torch',
              captionColor: torch ? palettes.dark.onAccent : 'white',
              active: torch,
              activeColor: palettes.dark.accent,
              onPress: () => setTorch((on) => !on),
              children: (
                <Pop on={torch}>
                  <TorchIcon size={23} color={torch ? palettes.dark.onAccent : 'white'} />
                </Pop>
              ),
            },
            {
              label: 'Scan from a photo',
              caption: 'Photo',
              pad: 21,
              onPress: scanPhoto,
              children: <ImageUp size={23} color="white" />,
            },
            {
              label: 'Create a code',
              caption: 'Create',
              pad: 21,
              onPress: () => router.push('/create'),
              children: <QrCode size={23} color="white" />,
            },
            {
              label: 'History',
              pad: 22,
              background: 'white',
              onPress: () => router.push('/history'),
              children: (
                <Pop on={count}>
                  <Row gap={8}>
                    <History size={22} color="#0B0C0F" />
                    <Label color="#0B0C0F">History{count ? ' ·' : ''}</Label>
                    {count ? (
                      <Ticker value={count} style={{ color: '#0B0C0F', fontFamily: 'SpaceGrotesk_500Medium', fontSize: 16 }} />
                    ) : null}
                  </Row>
                </Pop>
              ),
            },
          ]}
        />
      </Animated.View>
      )}

      {preview && (
        <Sheet floating color="#121419" bottom={insets.bottom} onClose={dismiss}>
          <VerdictCard verdict={preview.verdict} />
          <Button onPress={() => show(preview.scan)}>See details</Button>
          <Button kind="secondary" onPress={dismiss}>
            Keep scanning
          </Button>
        </Sheet>
      )}

      {choices.length > 0 && (
        <Sheet color="#121419" bottom={insets.bottom} onClose={() => setChoices([])}>
          <Label color="white">{choices.length} codes found. Which one?</Label>
          {choices.slice(0, 5).map((code, index) => (
            <Animated.View key={code} entering={rise(index + 1)}>
              <Tappable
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
                  {isSecretCode(code) ? 'Two-factor setup key' : code}
                </Label>
              </Tappable>
            </Animated.View>
          ))}
          <Button kind="secondary" onPress={() => setChoices([])}>
            Cancel
          </Button>
        </Sheet>
      )}
    </Box>
  )
}
