import { useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import {
  Flashlight,
  History,
  ImageUp,
  Pin,
  QrCode,
  ScanLine,
  ScanQrCode,
  Settings,
  SquarePlus,
  type LucideIcon,
} from 'lucide-react-native'
import { useEffect, useState } from 'react'
import { Image, Platform } from 'react-native'
import Animated from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { device, type ShortcutSupport } from '../../../modules/device'
import { usePrefsStore } from '../../store/usePrefsStore'
import { showDialog } from '../../ui/dialog'
import * as Haptics from '../../ui/haptics'
import { Header, useCollapsingHeader, useHeaderHeight } from '../../ui/Header'
import { pop, rise } from '../../ui/motion'
import { palettes, usePalette } from '../../ui/palette'
import { Box, Button, Card, IconButton, Label, Muted, Row, Screen, Tappable, TypeTile } from '../../ui/primitives'
import { Section, ToggleRow } from '../../ui/rows'
import { TiltCard } from '../../ui/TiltCard'
import { IconStrip, useAppIcon } from './AppIcons'

const ACTIONS: { action: string; label: string; Icon: LucideIcon; tile?: boolean }[] = [
  { action: 'scan', label: 'Scan code', Icon: ScanLine, tile: true },
  { action: 'torch', label: 'Torch scan', Icon: Flashlight },
  { action: 'photo', label: 'Scan photo', Icon: ImageUp, tile: true },
  { action: 'my-code', label: 'My code', Icon: ScanQrCode, tile: true },
  { action: 'create', label: 'Create code', Icon: QrCode, tile: true },
  { action: 'history', label: 'History', Icon: History },
]

// The four the launcher lists first when you hold the app icon.
const MENU = ACTIONS.slice(1, 5)

const failed = () => showDialog('Could not add it', 'Your launcher or phone did not accept the request.')

const check = (request: Promise<boolean> | undefined) => request?.then((ok) => ok || failed(), failed)

// A preview of the home screen: the chosen icon with its press-and-hold menu.
function Stage({ preview, name }: { preview: number; name: string }) {
  const dark = palettes.dark
  return (
    <TiltCard radius={32}>
      <Row
        gap={16}
        padding={20}
        borderRadius={32}
        backgroundColor={dark.surface as any}
        borderWidth={1}
        borderColor={dark.line as any}
      >
        <Box flex={1} alignItems="center" gap={10}>
          <Animated.View key={name} entering={pop()}>
            <Image source={preview} style={{ width: 96, height: 96, borderRadius: 26 }} />
          </Animated.View>
          <Label color="white" fontSize={14}>
            GlobalQR
          </Label>
        </Box>
        <Box width="56%" borderRadius={20} paddingVertical={6} backgroundColor={dark.raised as any}>
          {MENU.map(({ action, label, Icon }, index) => (
            <Animated.View key={action} entering={rise(index + 2)}>
              <Row gap={10} paddingHorizontal={14} height={40}>
                <Icon size={17} color={dark.accent} />
                <Label color="white" fontSize={13} numberOfLines={1}>
                  {label}
                </Label>
              </Row>
            </Animated.View>
          ))}
        </Box>
      </Row>
    </TiltCard>
  )
}

function Pill({ Icon, text, label, onPress }: { Icon: LucideIcon; text: string; label: string; onPress: () => void }) {
  const palette = usePalette()
  return (
    <Tappable
      flex={1}
      flexDirection="row"
      alignItems="center"
      justifyContent="center"
      gap={5}
      height={40}
      borderRadius={999}
      backgroundColor="raised"
      role="button"
      aria-label={label}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
        onPress()
      }}
    >
      <Icon size={15} color={palette.color} />
      <Label fontSize={13}>{text}</Label>
    </Tappable>
  )
}

export default function ShortcutsScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const palette = usePalette()
  const { scrollY, onScroll } = useCollapsingHeader()
  const headerHeight = useHeaderHeight()
  const recent = usePrefsStore((s) => s.recentShortcuts)
  const setPref = usePrefsStore((s) => s.setPref)
  const { icon, choose } = useAppIcon()
  const [support, setSupport] = useState<ShortcutSupport>({ pin: false, widget: false, tile: false })

  useEffect(() => {
    device?.getShortcutSupport?.().then(setSupport, () => {})
  }, [])

  return (
    <Screen>
      <StatusBar style="auto" />
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingTop: headerHeight, paddingHorizontal: 20, paddingBottom: insets.bottom + 24, gap: 24 }}
      >
        <Animated.View entering={rise(0)}>
          <Stage preview={icon.preview} name={icon.label} />
        </Animated.View>

        <Box gap={12}>
          <Muted role="heading" paddingHorizontal={4}>
            App icon
          </Muted>
          <IconStrip current={icon.name} onChoose={choose} />
        </Box>

        <Box gap={12}>
          <Box paddingHorizontal={4}>
            <Muted role="heading">Shortcuts</Muted>
            <Muted>
              {Platform.OS === 'ios'
                ? 'Touch and hold the app icon, or find these in the Shortcuts app, Spotlight and Siri.'
                : 'Touch and hold the app icon, or add an action to your home screen or quick settings.'}
            </Muted>
          </Box>
          <Row flexWrap="wrap" justifyContent="space-between" rowGap={12}>
            {ACTIONS.map(({ action, label, Icon, tile }, index) => (
              <Animated.View key={action} entering={rise(index + 1)} style={{ width: '48.2%' }}>
                <Card padding={12} gap={10}>
                  <TypeTile Icon={Icon} tint={palette.accent} size={40} />
                  <Label numberOfLines={1}>{label}</Label>
                  {(support.pin || (support.tile && tile)) && (
                    <Row gap={6}>
                      {support.pin && (
                        <Pill
                          Icon={Pin}
                          text="Home"
                          label={`Add ${label} to home screen`}
                          onPress={() =>
                            check(device?.pinShortcut?.(action, label, `globalqr://shortcut?action=${action}`, action))
                          }
                        />
                      )}
                      {support.tile && tile && (
                        <Pill
                          Icon={SquarePlus}
                          text="Tile"
                          label={`Add ${label} to quick settings`}
                          onPress={() => check(device?.addQuickTile?.(action))}
                        />
                      )}
                    </Row>
                  )}
                </Card>
              </Animated.View>
            ))}
          </Row>
        </Box>

        {support.widget && (
          <Animated.View entering={rise(4)}>
            <Card gap={16}>
              <Row gap={14}>
                <Box width={72} height={72} borderRadius={20} backgroundColor="ink" alignItems="center" justifyContent="center">
                  <ScanLine size={30} color={palette.onInk} />
                </Box>
                <Box flex={1}>
                  <Label>Home screen widget</Label>
                  <Muted>Start scanning with one tap.</Muted>
                </Box>
              </Row>
              <Button onPress={() => check(device?.pinWidget?.())}>Add widget</Button>
            </Card>
          </Animated.View>
        )}

        <Section title="Privacy" index={5}>
          <ToggleRow
            label="Recent scans in shortcuts"
            hint="Shows your last three scans when you hold the app icon. Anyone using your phone can see them."
            value={recent}
            onChange={(value) => setPref('recentShortcuts', value)}
          />
        </Section>
      </Animated.ScrollView>
      <Header
        title="Icons & shortcuts"
        scrollY={scrollY}
        right={<IconButton Icon={Settings} label="Settings" onPress={() => router.push('/settings')} />}
      />
    </Screen>
  )
}
