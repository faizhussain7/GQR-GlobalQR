import * as Linking from 'expo-linking'
import { router as navigation, useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import {
  CalendarPlus,
  Copy,
  Eye,
  EyeOff,
  ExternalLink,
  Globe,
  KeyRound,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Pin,
  ScanLine,
  Search,
  Share2,
  UserPlus,
  Wifi,
} from 'lucide-react-native'
import { useState } from 'react'
import { Platform, Share } from 'react-native'
import Animated from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { device } from '../../../../modules/device'
import { resultUrl } from '../../shortcuts/useShortcutSync'
import { SEARCH_ENGINES, useBrowserStore } from '../../../store/useBrowserStore'
import { usePrefsStore } from '../../../store/usePrefsStore'
import { useScanStore } from '../../../store/useScanStore'
import { Header, useCollapsingHeader, useHeaderHeight } from '../../../ui/Header'
import { rise, sharedMove } from '../../../ui/motion'
import { TiltCard } from '../../../ui/TiltCard'
import { usePalette } from '../../../ui/palette'
import { Body, Box, Button, Card, IconButton, Muted, Row, Screen, Tappable, Title, TypeTile } from '../../../ui/primitives'
import { headline, QR_TYPES } from '../../../ui/qrTypes'
import { copy } from '../../../ui/toast'
import type { ParsedQRData } from '../../../utils/qrParser'
import { isProductCode } from '../../../utils/product'
import { assess, checkLink } from '../../../utils/safety'
import { formatAmount } from '../../../utils/upi'
import PaymentCheck from '../components/PaymentCheck'
import ProductCard from '../components/ProductCard'
import VerdictCard from '../components/VerdictCard'
import { showDialog } from '../../../ui/dialog'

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
    GEO: [
      { label: 'Place', value: data.label },
      { label: 'Coordinates', value: `${data.latitude}, ${data.longitude}` },
    ],
    EVENT: [
      { label: 'Title', value: data.title },
      { label: 'Where', value: data.location },
      { label: 'Starts', value: data.start && new Date(data.start).toLocaleString() },
      { label: 'Ends', value: data.end && new Date(data.end).toLocaleString() },
    ],
    OTP: [
      { label: 'Service', value: data.issuer },
      { label: 'Account', value: data.account },
      { label: 'Setup key', value: data.secret, secret: true },
    ],
    TEXT: [{ label: 'Content', value: raw }],
  }
  return all[type].filter((f) => f.value)
}

const open = (url: string) =>
  Linking.openURL(url).catch(() => showDialog('Cannot open this', 'No app on this device can handle it.'))

const unavailable = () => showDialog('Cannot do that here', 'No app on this device can handle it.')

const browse = (url: string) => navigation.push({ pathname: '/browser', params: { url } })

async function joinWifi(data: Record<string, any>) {
  try {
    const added = await device?.addWifi(data.ssid, data.password, data.security, data.hidden)
    if (added) return
  } catch {}
  if (data.password) await copy(data.password, 'Password copied')
  showDialog('Join from Wi-Fi settings', `Choose "${data.ssid}" in your Wi-Fi settings.`)
}

function actions({ type, data, raw }: ParsedQRData) {
  const native = device != null
  switch (type) {
    case 'URL': {
      const label = checkLink(data.url).length ? 'Open anyway' : 'Open link'
      return useBrowserStore.getState().settings.openLinksInApp
        ? [
            { label, Icon: Globe, run: () => browse(data.url) },
            { label: 'System', Icon: ExternalLink, run: () => open(data.url) },
          ]
        : [{ label, Icon: ExternalLink, run: () => open(data.url) }]
    }
    case 'WIFI':
      return [
        ...(native && data.ssid ? [{ label: 'Join network', Icon: Wifi, run: () => joinWifi(data) }] : []),
        ...(data.password ? [{ label: 'Copy password', Icon: Copy, run: () => copy(data.password, 'Password copied') }] : []),
      ]
    case 'VCARD':
      return [
        ...(native
          ? [
              {
                label: 'Save contact',
                Icon: UserPlus,
                run: () =>
                  device
                    ?.addContact(data.name ?? '', data.phone ?? '', data.email ?? '', data.organization ?? '')
                    .catch(unavailable),
              },
            ]
          : []),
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
    case 'GEO':
      return [{ label: 'Open map', Icon: MapPin, run: () => open(raw) }]
    case 'EVENT':
      return native && data.start
        ? [
            {
              label: 'Add to calendar',
              Icon: CalendarPlus,
              run: () =>
                device?.addEvent(data.title, data.location, data.start, data.end ?? data.start + 3600000).catch(unavailable),
            },
          ]
        : []
    case 'OTP':
      return [{ label: 'Open in authenticator', Icon: KeyRound, run: () => open(raw) }]
    case 'TEXT': {
      const search = SEARCH_ENGINES[useBrowserStore.getState().settings.searchEngine].url
      return [
        ...(isProductCode(raw) ? [{ label: 'Search product', Icon: Search, run: () => browse(search + raw) }] : []),
        { label: 'Copy text', Icon: Copy, run: () => copy(raw) },
      ]
    }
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
          label={`${shown ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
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
  const knownPayees = usePrefsStore((s) => s.knownPayees)
  const payees = usePrefsStore((s) => s.payees)
  const saved = useScanStore((s) => s.scanHistory.find((item) => item.raw === s.currentScan?.raw)?.id)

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
  const verdict = assess(scan, { knownPayees, payees })
  const id = 'id' in scan ? String(scan.id) : undefined

  return (
    <Screen>
      <StatusBar style="auto" />
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: headerHeight, paddingHorizontal: 20, paddingBottom: 24, gap: 16 }}
      >
        <Animated.View entering={rise()}>
          <VerdictCard verdict={verdict} />
        </Animated.View>

        <Animated.View entering={id ? undefined : rise(1)}>
          <TiltCard flip={!id}>
            <Animated.View
              sharedTransitionTag={id && `scan-card-${id}`}
              sharedTransitionStyle={id ? sharedMove : undefined}
              style={{ borderRadius: 28, padding: 24, gap: 16, backgroundColor: tint }}
            >
              <TypeTile Icon={Icon} tint="#FFFFFF" size={56} tag={id && `scan-tile-${id}`} />
              <Title color="#0B0C0F" numberOfLines={3}>
                {headline(scan.type, scan.data, scan.raw)}
              </Title>
              {amount && (
                <Title color="#0B0C0F" fontSize={44} lineHeight={1.15}>
                  {amount}
                </Title>
              )}
            </Animated.View>
          </TiltCard>
        </Animated.View>

        {scan.type === 'UPI' && (
          <Animated.View entering={rise(2)}>
            <PaymentCheck key={scan.raw} raw={scan.raw} data={scan.data} />
          </Animated.View>
        )}

        {scan.type === 'TEXT' && isProductCode(scan.raw) && <ProductCard key={scan.raw} code={scan.raw} />}

        {primary && (
          <Animated.View entering={rise(3)}>
            <Box gap={12}>
              <Button Icon={primary.Icon} onPress={primary.run}>
                {primary.label}
              </Button>
              {others.length > 0 && (
                <Row gap={12}>
                  {others.map((a) => (
                    <Button key={a.label} flex={1} kind="secondary" Icon={a.Icon} onPress={a.run}>
                      {a.label}
                    </Button>
                  ))}
                </Row>
              )}
            </Box>
          </Animated.View>
        )}

        {rows.length > 0 && (
          <Animated.View entering={rise(4)}>
            <Card paddingVertical={6}>
              {rows.map((f, i) => (
                <FieldRow key={`${scan.raw}${f.label}`} {...f} value={f.value!} divider={i > 0} />
              ))}
            </Card>
          </Animated.View>
        )}

        {saved && device?.pinShortcut && Platform.OS === 'android' && (
          <Button
            kind="secondary"

            Icon={Pin}

            onPress={() => device?.pinShortcut?.(saved, headline(scan.type, scan.data, scan.raw), resultUrl(saved), 'recent')}
          >
            Add to home screen
          </Button>
        )}

        {scan.type !== 'TEXT' && (
          <Animated.View entering={rise(5)}>
            <Card paddingVertical={6}>
              <FieldRow
                key={scan.raw}
                label="Raw data"
                value={scan.raw}
                secret={scan.type === 'OTP' || (scan.type === 'WIFI' && Boolean(scan.data.password))}
                divider={false}
              />
            </Card>
          </Animated.View>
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
        right={
          scan.type === 'OTP' ? undefined : (
            <IconButton Icon={Share2} label="Share" onPress={() => Share.share({ message: scan.raw })} />
          )
        }
      />
    </Screen>
  )
}
