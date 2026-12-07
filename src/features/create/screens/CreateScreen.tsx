import { StatusBar } from 'expo-status-bar'
import { useRouter } from 'expo-router'
import { Share2, Star } from 'lucide-react-native'
import { useRef, useState } from 'react'
import { Alert } from 'react-native'
import QRCode from 'react-native-qrcode-svg'
import Animated from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { usePrefsStore } from '../../../store/usePrefsStore'
import { Header, useCollapsingHeader, useHeaderHeight } from '../../../ui/Header'
import { Input } from '../../../ui/Input'
import { Box, Button, Label, Muted, Row, Screen, Tappable } from '../../../ui/primitives'
import { contactPayload, upiPayload, wifiPayload } from '../../../utils/payloads'
import { shareFile } from '../../../utils/shareFile'

const KINDS = {
  text: { label: 'Link or text', fields: ['Link or text'], build: ([text]: string[]) => text },
  upi: { label: 'UPI', fields: ['UPI ID', 'Name'], build: ([id, name]: string[]) => (id.includes('@') ? upiPayload(id, name) : '') },
  wifi: { label: 'Wi-Fi', fields: ['Network name', 'Password'], build: ([ssid, pass]: string[]) => (ssid ? wifiPayload(ssid, pass) : '') },
  contact: {
    label: 'Contact',
    fields: ['Name', 'Phone', 'Email'],
    build: ([name, phone, email]: string[]) => (name ? contactPayload(name, phone, email) : ''),
  },
}

type Kind = keyof typeof KINDS

export default function CreateScreen() {
  const insets = useSafeAreaInsets()
  const { scrollY, onScroll } = useCollapsingHeader()
  const headerHeight = useHeaderHeight()
  const [kind, setKind] = useState<Kind>('text')
  const [values, setValues] = useState<string[]>(['', '', ''])
  const svg = useRef<any>(null)
  const router = useRouter()
  const setMyCode = usePrefsStore((s) => s.setMyCode)

  const { fields, build } = KINDS[kind]
  const payload = build(values.map((v) => v.trim()))
  const tooLong = payload.length > 1200

  const share = () =>
    svg.current?.toDataURL((base64: string) => {
      shareFile('globalqr-code.png', base64.replace(/\s/g, ''), 'image/png', 'base64').catch(() =>
        Alert.alert('Could not share', 'Please try again.')
      )
    })

  return (
    <Screen>
      <StatusBar style="auto" />
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={{ paddingTop: headerHeight, paddingHorizontal: 20, paddingBottom: insets.bottom + 24, gap: 16 }}
      >
        <Row flexWrap="wrap" gap={8}>
          {(Object.keys(KINDS) as Kind[]).map((key) => (
            <Tappable
              key={key}
              height={40}
              paddingHorizontal={16}
              borderRadius={999}
              justifyContent="center"
              backgroundColor={key === kind ? 'ink' : 'raised'}
              role="button"
              aria-selected={key === kind}
              onPress={() => {
                setKind(key)
                setValues(['', '', ''])
              }}
            >
              <Label fontSize={14} color={key === kind ? 'onInk' : 'color'}>
                {KINDS[key].label}
              </Label>
            </Tappable>
          ))}
        </Row>

        {fields.map((field, i) => (
          <Input
            key={`${kind}-${field}`}
            placeholder={field}
            aria-label={field}
            autoCapitalize={field === 'Name' ? 'words' : 'none'}
            value={values[i]}
            onChangeText={(text) => setValues((all) => all.map((v, j) => (j === i ? text : v)))}
          />
        ))}

        <Box alignItems="center" padding={24} borderRadius={28} backgroundColor="#FFFFFF" minHeight={288} justifyContent="center">
          {payload && !tooLong ? (
            <QRCode value={payload} size={240} quietZone={12} getRef={(ref) => (svg.current = ref)} />
          ) : (
            <Muted color="#5C5F66">{tooLong ? 'That is too long for one code.' : 'Fill in the fields to see your code.'}</Muted>
          )}
        </Box>

        {payload && !tooLong ? (
          <Box gap={12}>
            <Button Icon={Share2} onPress={share}>
              Save or share
            </Button>
            <Button
              kind="secondary"
              Icon={Star}
              onPress={() => {
                setMyCode(payload)
                router.push('/my-code')
              }}
            >
              Use as my code
            </Button>
          </Box>
        ) : null}
      </Animated.ScrollView>

      <Header title="Create a code" scrollY={scrollY} />
    </Screen>
  )
}
