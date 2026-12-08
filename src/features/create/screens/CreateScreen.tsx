import { StatusBar } from 'expo-status-bar'
import { useRouter } from 'expo-router'
import { Share2, Star } from 'lucide-react-native'
import { useDeferredValue, useRef, useState } from 'react'
import QRCode from 'react-native-qrcode-svg'
import Animated, { FadeIn } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { usePrefsStore } from '../../../store/usePrefsStore'
import { Header, useCollapsingHeader, useHeaderHeight } from '../../../ui/Header'
import { Input } from '../../../ui/Input'
import { leave, reflow, rise, sharedMove } from '../../../ui/motion'
import { Segmented } from '../../../ui/Segmented'
import { Box, Button, Muted, Screen } from '../../../ui/primitives'
import { contactPayload, upiPayload, wifiPayload } from '../../../utils/payloads'
import { shareFile } from '../../../utils/shareFile'
import { showDialog } from '../../../ui/dialog'

const KINDS = {
  text: { label: 'Link or text', fields: ['Link or text'], build: ([text]: string[]) => text },
  upi: {
    label: 'UPI',
    fields: ['UPI ID', 'Name'],
    build: ([id, name]: string[]) => (id.includes('@') ? upiPayload(id, name) : ''),
  },
  wifi: {
    label: 'Wi-Fi',
    fields: ['Network name', 'Password'],
    build: ([ssid, pass]: string[]) => (ssid ? wifiPayload(ssid, pass) : ''),
  },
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
  const addCode = usePrefsStore((s) => s.addCode)

  const { fields, build } = KINDS[kind]
  const payload = build(values.map((v) => v.trim()))
  const tooLong = payload.length > 1200
  const ready = payload !== '' && !tooLong
  const drawn = useDeferredValue(payload)

  const share = () =>
    svg.current?.toDataURL((base64: string) => {
      shareFile('globalqr-code.png', base64.replace(/\s/g, ''), 'image/png', 'base64').catch(() =>
        showDialog('Could not share', 'Please try again.')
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
        <Segmented
          wrap
          options={(Object.keys(KINDS) as Kind[]).map((key) => ({ value: key, label: KINDS[key].label }))}
          value={kind}
          onChange={(key) => {
            setKind(key)
            setValues(['', '', ''])
          }}
        />

        {fields.map((field, i) => (
          <Animated.View key={`${kind}-${field}`} entering={rise(i)}>
            <Input
              placeholder={field}
              aria-label={field}
              autoCapitalize={field === 'Name' ? 'words' : 'none'}
              value={values[i]}
              onChangeText={(text) => setValues((all) => all.map((v, j) => (j === i ? text : v)))}
            />
          </Animated.View>
        ))}

        <Animated.View layout={reflow}>
          <Animated.View
            sharedTransitionTag={ready ? 'my-code' : undefined}
            sharedTransitionStyle={ready ? sharedMove : undefined}
            style={{
              alignItems: 'center',
              justifyContent: 'center',
              padding: 24,
              borderRadius: 28,
              minHeight: 288,
              backgroundColor: '#FFFFFF',
            }}
          >
            {ready && drawn ? (
              <Animated.View entering={FadeIn.duration(220)}>
                <QRCode value={drawn} size={240} quietZone={12} getRef={(ref) => (svg.current = ref)} />
              </Animated.View>
            ) : (
              <Muted color="#5C5F66">{tooLong ? 'That is too long for one code.' : 'Fill in the fields to see your code.'}</Muted>
            )}
          </Animated.View>
        </Animated.View>

        {ready ? (
          <Animated.View entering={rise()} exiting={leave} layout={reflow}>
            <Box gap={12}>
              <Button Icon={Share2} onPress={share}>
                Save or share
              </Button>
              <Button
                kind="secondary"
                Icon={Star}
                onPress={() => {
                  if (addCode(payload)) router.push('/my-code')
                  else showDialog('No room for another code', 'Remove one from My code first.')
                }}
              >
                Add to my codes
              </Button>
            </Box>
          </Animated.View>
        ) : null}
      </Animated.ScrollView>

      <Header title="Create a code" scrollY={scrollY} />
    </Screen>
  )
}
