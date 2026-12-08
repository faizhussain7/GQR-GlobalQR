import { Copy, Eye, EyeOff, type LucideIcon } from 'lucide-react-native'
import QRCode from 'react-native-qrcode-svg'
import Animated from 'react-native-reanimated'
import { sharedMove } from '../../ui/motion'
import { Box, IconButton, Label, Muted, Row, Title, TypeTile } from '../../ui/primitives'
import { headline, QR_TYPES } from '../../ui/qrTypes'
import { copy } from '../../ui/toast'
import { parseQRCodeContent } from '../../utils/qrParser'
import { formatAmount } from '../../utils/upi'
import { Layer } from './FlipCard'

export const INK = '#0B0C0F'
export const SOFT = '#EAEAE3'
const GREY = '#5C5F66'

export function describe(code: string) {
  const { type, data } = parseQRCodeContent(code)
  const detail: string =
    type === 'UPI'
      ? data.pa
      : type === 'WIFI'
        ? 'Scan to join the network'
        : type === 'VCARD'
          ? data.phone || data.email || ''
          : ''
  return { type, data, title: headline(type, data, code), detail, ...QR_TYPES[type] }
}

export function Front({
  code,
  shown,
  size,
  amount,
}: {
  code: string
  /** What the QR holds: the code, plus an amount when one is set. */
  shown: string
  size: number
  amount?: string
}) {
  const info = describe(code)
  return (
    <Box alignItems="center" gap={14} padding={20}>
      <Layer depth={9}>
        <Row gap={10} maxWidth={size}>
          <TypeTile Icon={info.Icon} tint={info.tint} size={36} />
          <Title color={INK} fontSize={22} numberOfLines={1} flexShrink={1}>
            {info.title}
          </Title>
        </Row>
      </Layer>
      <Layer depth={4}>
        <Animated.View sharedTransitionTag="my-code" sharedTransitionStyle={sharedMove}>
          <QRCode value={shown} size={size} quietZone={8} backgroundColor="transparent" />
        </Animated.View>
      </Layer>
      <Layer depth={13}>
        {amount ? (
          <Box paddingHorizontal={18} paddingVertical={6} borderRadius={999} backgroundColor="#C8F751">
            <Label color={INK}>{formatAmount(amount)}</Label>
          </Box>
        ) : (
          <Label color={GREY} numberOfLines={1} maxWidth={size}>
            {info.detail || info.label}
          </Label>
        )}
      </Layer>
    </Box>
  )
}

function Line({ label, value, copyable = true }: { label: string; value: string; copyable?: boolean }) {
  return (
    <Row gap={10}>
      <Box flex={1}>
        <Muted color={GREY}>{label}</Muted>
        <Label color={INK} numberOfLines={2}>
          {value}
        </Label>
      </Box>
      {copyable && (
        <IconButton Icon={Copy} label={`Copy ${label}`} size={40} color={INK} background={SOFT} onPress={() => copy(value)} />
      )}
    </Row>
  )
}

export function Back({ code, revealed, onReveal }: { code: string; revealed: boolean; onReveal: () => void }) {
  const info = describe(code)
  const { type, data } = info
  const Reveal: LucideIcon = revealed ? EyeOff : Eye

  return (
    <Box flex={1} padding={24} gap={16} justifyContent="center">
      <Layer depth={10}>
        <Muted color={GREY}>{info.label}</Muted>
        <Title color={INK} fontSize={24} numberOfLines={2}>
          {info.title}
        </Title>
      </Layer>
      <Layer depth={5} style={{ gap: 14 }}>
        {type === 'UPI' && <Line label="UPI ID" value={data.pa} />}
        {type === 'WIFI' && (
          <>
            <Line label="Network" value={data.ssid} />
            {data.password ? (
              <Row gap={10}>
                <Box flex={1}>
                  <Muted color={GREY}>Password</Muted>
                  <Label color={INK} numberOfLines={2}>
                    {revealed ? data.password : '••••••••'}
                  </Label>
                </Box>
                <IconButton
                  Icon={Reveal}
                  label={revealed ? 'Hide password' : 'Show password'}
                  size={40}
                  color={INK}
                  background={SOFT}
                  onPress={onReveal}
                />
                <IconButton
                  Icon={Copy}
                  label="Copy password"
                  size={40}
                  color={INK}
                  background={SOFT}
                  onPress={() => copy(data.password, 'Password copied')}
                />
              </Row>
            ) : (
              <Line label="Password" value="Open network" copyable={false} />
            )}
          </>
        )}
        {type === 'VCARD' && (
          <>
            {data.phone ? <Line label="Phone" value={data.phone} /> : null}
            {data.email ? <Line label="Email" value={data.email} /> : null}
            {data.organization ? <Line label="Organisation" value={data.organization} /> : null}
          </>
        )}
        {type !== 'UPI' && type !== 'WIFI' && type !== 'VCARD' && (
          <Row gap={10}>
            <Label color={INK} flex={1} numberOfLines={8}>
              {code}
            </Label>
            <IconButton Icon={Copy} label="Copy" size={40} color={INK} background={SOFT} onPress={() => copy(code)} />
          </Row>
        )}
      </Layer>
    </Box>
  )
}
