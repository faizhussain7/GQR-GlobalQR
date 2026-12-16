import { Flashlight, FlashlightOff, ImageUp, Share2, TriangleAlert, X } from 'lucide-react-native'
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated'
import { usePrefsStore } from '../../store/usePrefsStore'
import { palettes } from '../../ui/palette'
import { showDialog } from '../../ui/dialog'
import { Box, Button, IconButton, Label, Muted, Row, Title } from '../../ui/primitives'
import { headline, QR_TYPES } from '../../ui/qrTypes'
import { toCsv } from '../../utils/payloads'
import { parseQRCodeContent } from '../../utils/qrParser'
import { assess } from '../../utils/safety'
import { shareFile } from '../../utils/shareFile'

const SHOWN = 3

export function BatchPanel({
  codes,
  bottom,
  torch,
  onTorch,
  onPhoto,
  onClose,
}: {
  codes: string[]
  bottom: number
  torch: boolean
  onTorch: () => void
  onPhoto: () => void
  onClose: () => void
}) {
  const share = () => {
    const rows = codes.map((code) => [QR_TYPES[parseQRCodeContent(code).type].label, code])
    shareFile('globalqr-batch.csv', toCsv([['type', 'content'], ...rows]), 'text/csv').catch(() =>
      showDialog('Could not share', 'Please try again.')
    )
  }
  return (
    <Animated.View entering={FadeInDown.duration(220)} style={{ position: 'absolute', left: 12, right: 12, bottom: bottom + 12 }}>
      <Box padding={16} gap={12} borderRadius={28} backgroundColor="#121419">
        <Row justifyContent="space-between">
          <Title color="white" fontSize={22}>
            {codes.length} scanned
          </Title>
          <Row gap={8}>
            <IconButton
              Icon={torch ? FlashlightOff : Flashlight}
              label={torch ? 'Turn torch off' : 'Turn torch on'}
              size={40}
              color={torch ? palettes.dark.onAccent : 'white'}
              background={torch ? palettes.dark.accent : '#262A33'}
              onPress={onTorch}
            />
            <IconButton Icon={ImageUp} label="Scan from a photo" size={40} color="white" background="#262A33" onPress={onPhoto} />
            <IconButton Icon={X} label="End batch" size={40} color="white" background="#262A33" onPress={onClose} />
          </Row>
        </Row>
        {codes.length === 0 && <Muted color="#9BA0AA">Point at one code after another. Repeats are skipped.</Muted>}
        {codes
          .slice(-SHOWN)
          .reverse()
          .map((code) => {
            const scan = parseQRCodeContent(code)
            const risky = assess(scan, usePrefsStore.getState()).level !== 'clear'
            const { Icon, tint } = QR_TYPES[scan.type]
            return (
              <Animated.View key={code} entering={FadeInDown.duration(200)} layout={LinearTransition.duration(180)}>
                <Row gap={10}>
                  <Box width={32} height={32} borderRadius={10} alignItems="center" justifyContent="center" backgroundColor={tint as any}>
                    <Icon size={16} color="#0B0C0F" />
                  </Box>
                  <Label color="white" flex={1} numberOfLines={1}>
                    {headline(scan.type, scan.data, scan.raw)}
                  </Label>
                  {risky && <TriangleAlert size={18} color="#FFB65C" aria-label="Check this one before opening" />}
                </Row>
              </Animated.View>
            )
          })}
        {codes.length > SHOWN && <Muted color="#9BA0AA">+ {codes.length - SHOWN} more in the list</Muted>}
        {codes.length > 0 && (
          <Button Icon={Share2} onPress={share}>
            Share list
          </Button>
        )}
      </Box>
    </Animated.View>
  )
}
