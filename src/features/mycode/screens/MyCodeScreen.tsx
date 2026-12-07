import { useFocusEffect, useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { ArrowLeft, Trash2 } from 'lucide-react-native'
import { useCallback } from 'react'
import { Alert, AppState, useWindowDimensions } from 'react-native'
import QRCode from 'react-native-qrcode-svg'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { device } from '../../../../modules/device'
import { usePrefsStore } from '../../../store/usePrefsStore'
import { Body, Box, Button, IconButton, Label, Row, Title } from '../../../ui/primitives'
import { parseQRCodeContent } from '../../../utils/qrParser'

const INK = '#0B0C0F'

const brighten = (on: boolean) => device?.setFullBrightness?.(on).catch(() => {})

export default function MyCodeScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const { width } = useWindowDimensions()
  const code = usePrefsStore((s) => s.myCode)
  const setMyCode = usePrefsStore((s) => s.setMyCode)

  useFocusEffect(
    useCallback(() => {
      brighten(true)
      const subscription = AppState.addEventListener('change', (state) => brighten(state === 'active'))
      return () => {
        subscription.remove()
        brighten(false)
      }
    }, [])
  )

  const parsed = code ? parseQRCodeContent(code) : null
  const title = parsed?.data.pn || parsed?.data.ssid || parsed?.data.name || 'My code'
  const detail = parsed?.data.pa || (parsed?.type === 'WIFI' ? 'Scan to join the network' : '')

  const remove = () =>
    Alert.alert('Remove your code?', 'You can set it again from Create.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => setMyCode(null) },
    ])

  return (
    <Box flex={1} backgroundColor="#FFFFFF" paddingHorizontal={24} paddingTop={insets.top + 8} paddingBottom={insets.bottom + 24}>
      <StatusBar style="dark" />
      <Row justifyContent="space-between">
        <IconButton
          Icon={ArrowLeft}
          label="Back"
          color={INK}
          background="#EAEAE3"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        />
        {code ? <IconButton Icon={Trash2} label="Remove my code" color={INK} background="#EAEAE3" onPress={remove} /> : null}
      </Row>

      <Box flex={1} alignItems="center" justifyContent="center" gap={20}>
        {code ? (
          <>
            <Title color={INK} textAlign="center">
              {title}
            </Title>
            <QRCode value={code} size={Math.min(width - 64, 360)} />
            {detail ? <Label color={INK}>{detail}</Label> : null}
          </>
        ) : (
          <>
            <Title color={INK} textAlign="center">
              No code yet
            </Title>
            <Body color="#5C5F66" textAlign="center">
              Create your payment, Wi-Fi or contact code, then choose “Use as my code”.
            </Body>
            <Button onPress={() => router.push('/create')}>Create my code</Button>
          </>
        )}
      </Box>
    </Box>
  )
}
