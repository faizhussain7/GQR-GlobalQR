import * as Linking from 'expo-linking'
import { router as navigation, useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { Copy, Eye, EyeOff, ExternalLink, Globe, Mail, MessageSquare, Phone, ScanLine, Share2 } from 'lucide-react-native'
import { useState } from 'react'
import { Alert, Share } from 'react-native'
import Animated, { FadeInDown } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useBrowserStore } from '../../../store/useBrowserStore'
import { useScanStore } from '../../../store/useScanStore'
import { Header, useCollapsingHeader, useHeaderHeight } from '../../../ui/Header'
import { usePalette } from '../../../ui/palette'
import { Body, Box, Button, Card, IconButton, Muted, Row, Screen, Tappable, Title, TypeTile } from '../../../ui/primitives'
import { headline, QR_TYPES } from '../../../ui/qrTypes'
import { copy } from '../../../ui/toast'
import type { ParsedQRData } from '../../../utils/qrParser'
import { formatAmount } from '../../../utils/upiHandler'
import UPIApps from '../components/UPIApps'

type Field = { label: string; value?: string; secret?: boolean }

function fields({ type, data, raw }: ParsedQRData): Field[] {
  const all: Record<ParsedQRData['type'], Field[]> = {
    UPI: [
      { label: 'UPI ID', value: data.pa },
      { label: 'Note', value: data.tn },
      { label: 'Reference', value: data.tr },
    ],
    URL: [{ label: 'Full address', value: data.url }],
    WIFI: [
      { label: 'Network', value: data.ssid },
      { label: 'Password', value: data.password, secret: true },
      { label: 'Security', value: data.security },
    ],
    VCARD: [
      { label: 'Name', value: data.name },
      { label: 'Phone', value: data.phone },
      { label: 'Email', value: data.email },
      { label: 'Organisation', value: data.organization },
      { label: 'Website', value: data.url },
    ],
    EMAIL: [
      { label: 'To', value: data.email },
      { label: 'Subject', value: data.subject },
      { label: 'Message', value: data.body },
    ],
    PHONE: [{ label: 'Number', value: data.phone }],
    SMS: [
      { label: 'To', value: data.phone },
      { label: 'Message', value: data.body },
    ],
    TEXT: [{ label: 'Content', value: raw }],
  }
  return all[type].filter((f) => f.value)
}

const open = (url: string) =>
  Linking.openURL(url).catch(() => Alert.alert('Cannot open this', 'No app on this device can handle it.'))

function actions({ type, data, raw }: ParsedQRData) {
  switch (type) {
    case 'URL':
      return useBrowserStore.getState().settings.openLinksInApp
        ? [
            {
              label: 'Open link',
              Icon: Globe,
              run: () => navigation.push({ pathname: '/browser', params: { url: data.url } }),
            },
            { label: 'System', Icon: ExternalLink, run: () => open(data.url) },
          ]
        : [{ label: 'Open link', Icon: ExternalLink, run: () => open(data.url) }]
    case 'WIFI':
      return data.password
        ? [{ label: 'Copy password', Icon: Copy, run: () => copy(data.password, 'Password copied') }]
        : []
    case 'VCARD':
      return [
        ...(data.phone ? [{ label: 'Call', Icon: Phone, run: () => open(`tel:${data.phone}`) }] : []),
        ...(data.email ? [{ label: 'Email', Icon: Mail, run: () => open(`mailto:${data.email}`) }] : []),
      ]
    case 'EMAIL':
      return [{ label: 'Write email', Icon: Mail, run: () => open(raw) }]
    case 'PHONE':
      return [{ label: 'Call', Icon: Phone, run: () => open(`tel:${data.phone}`) }]
    case 'SMS':
      return [
        {
          label: 'Send message',
          Icon: MessageSquare,
          run: () => open(`sms:${data.phone}${data.body ? `?body=${encodeURIComponent(data.body)}` : ''}`),
        },
      ]
    case 'TEXT':
      return [{ label: 'Copy text', Icon: Copy, run: () => copy(raw) }]
    default:
      return []
  }
}

function FieldRow({ label, value, secret, divider }: Field & { value: string; divider: boolean }) {
  const palette = usePalette()
  const [shown, setShown] = useState(!secret)
  return (
    <Row gap={12} paddingVertical={14} borderTopWidth={divider ? 1 : 0} borderColor="line">
      <Tappable flex={1} role="button" aria-label={`Copy ${label}`} onPress={() => copy(value, `${label} copied`)}>
        <Muted>{label}</Muted>
        <Body>{shown ? value : '••••••••••'}</Body>
      </Tappable>
      {secret && (
        <IconButton
          Icon={shown ? EyeOff : Eye}
          label={shown ? 'Hide password' : 'Show password'}
          size={40}
          onPress={() => setShown((s) => !s)}
        />
      )}
      <Copy size={18} color={palette.muted} />
    </Row>
  )
}

export default function ResultScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const scan = useScanStore((s) => s.currentScan)
  const { scrollY, onScroll } = useCollapsingHeader()
  const headerHeight = useHeaderHeight()

  if (!scan) {
    return (
      <Screen>
        <Header title="Nothing scanned" scrollY={scrollY} />
      </Screen>
    )
  }

  const { label, tint, Icon } = QR_TYPES[scan.type]
  const amount = scan.type === 'UPI' && scan.data.am ? formatAmount(scan.data.am, scan.data.cu) : null
  const rows = fields(scan)
  const [primary, ...others] = actions(scan)

  return (
    <Screen>
      <StatusBar style="auto" />
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingTop: headerHeight, paddingHorizontal: 20, paddingBottom: 24, gap: 16 }}
      >
        <Animated.View entering={FadeInDown.duration(350)}>
          <Box borderRadius={28} padding={24} gap={16} backgroundColor={tint as any}>
            <TypeTile Icon={Icon} tint="#FFFFFF" size={56} />
            <Title color="#0B0C0F" numberOfLines={3}>
              {headline(scan.type, scan.data, scan.raw)}
            </Title>
            {amount && (
              <Title color="#0B0C0F" fontSize={44} lineHeight={1.15}>
                {amount}
              </Title>
            )}
            {scan.type === 'URL' && (
              <Body color="#0B0C0F">Check the address above before you open it.</Body>
            )}
          </Box>
        </Animated.View>

        {primary && (
          <Row gap={12}>
            <Button flex={1} Icon={primary.Icon} onPress={primary.run}>
              {primary.label}
            </Button>
            {others.map((a) => (
              <Button key={a.label} flex={1} kind="secondary" Icon={a.Icon} onPress={a.run}>
                {a.label}
              </Button>
            ))}
          </Row>
        )}

        {scan.type === 'UPI' && <UPIApps raw={scan.raw} />}

        {rows.length > 0 && (
          <Animated.View entering={FadeInDown.delay(80).duration(350)}>
            <Card paddingVertical={6}>
              {rows.map((f, i) => (
                <FieldRow key={f.label} {...f} value={f.value!} divider={i > 0} />
              ))}
            </Card>
          </Animated.View>
        )}

        {scan.type !== 'TEXT' && (
          <Card paddingVertical={6}>
            <FieldRow label="Raw data" value={scan.raw} divider={false} />
          </Card>
        )}
      </Animated.ScrollView>

      <Box paddingHorizontal={20} paddingTop={12} paddingBottom={insets.bottom + 12}>
        <Button kind="secondary" Icon={ScanLine} onPress={() => router.dismissTo('/')}>
          Scan another
        </Button>
      </Box>

      <Header
        title={label}
        scrollY={scrollY}
        right={<IconButton Icon={Share2} label="Share" onPress={() => Share.share({ message: scan.raw })} />}
      />
    </Screen>
  )
}
