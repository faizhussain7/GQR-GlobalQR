import { useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { Globe, HardDriveDownload, HardDriveUpload, Sparkles, Trash2 } from 'lucide-react-native'
import Animated from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useBrowserStore } from '../../store/useBrowserStore'
import { usePrefsStore, type ThemeChoice } from '../../store/usePrefsStore'
import { saveBackup, restoreBackup } from '../../utils/backup'
import { useScanStore } from '../../store/useScanStore'
import { AppInfo } from '../../ui/AppInfo'
import { showDialog } from '../../ui/dialog'
import { Header, useCollapsingHeader, useHeaderHeight } from '../../ui/Header'
import { rise } from '../../ui/motion'
import { Box, Muted, Screen } from '../../ui/primitives'
import { LinkRow, Section, ToggleRow } from '../../ui/rows'
import { Segmented } from '../../ui/Segmented'

const THEMES: { value: ThemeChoice; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
]

export default function SettingsScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const { scrollY, onScroll } = useCollapsingHeader()
  const headerHeight = useHeaderHeight()
  const theme = usePrefsStore((s) => s.theme)
  const haptics = usePrefsStore((s) => s.haptics)
  const lookupProducts = usePrefsStore((s) => s.lookupProducts)
  const saveScans = usePrefsStore((s) => s.saveScans)
  const setPref = usePrefsStore((s) => s.setPref)
  const showIntro = usePrefsStore((s) => s.showIntro)
  const openInApp = useBrowserStore((s) => s.settings.openLinksInApp)
  const setBrowser = useBrowserStore((s) => s.set)
  const count = useScanStore((s) => s.scanHistory.length)
  const clearHistory = useScanStore((s) => s.clearHistory)

  const confirmClear = () =>
    showDialog('Clear scan history?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: () => clearHistory() },
    ])

  const backUp = () =>
    showDialog('Back up your data?', 'The file is not encrypted and can hold Wi-Fi passwords. Keep it somewhere private.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Back up', onPress: () => saveBackup().catch(() => showDialog('Could not back up', 'Please try again.')) },
    ])

  const restore = () =>
    restoreBackup().then(
      (added) => added && showDialog('Restored', `Added ${added.scans} scans and ${added.codes} of your codes.`),
      () => showDialog('Could not restore', 'Choose a backup file made by GlobalQR.')
    )

  return (
    <Screen>
      <StatusBar style="auto" />
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingTop: headerHeight, paddingHorizontal: 20, paddingBottom: insets.bottom + 24, gap: 20 }}
      >
        <Animated.View entering={rise(0)}>
          <Box gap={8}>
            <Muted role="heading" paddingHorizontal={4}>
              Theme
            </Muted>
            <Segmented options={THEMES} value={theme} onChange={(value) => setPref('theme', value)} />
          </Box>
        </Animated.View>

        <Section title="Scanning" index={1}>
          <ToggleRow
            label="Save scan history"
            hint="Keep new scans on this device."
            value={saveScans}
            onChange={(value) => setPref('saveScans', value)}
          />
          <ToggleRow
            divider
            label="Open scanned links here"
            hint="Otherwise they open in your system browser."
            value={openInApp}
            onChange={(value) => setBrowser('openLinksInApp', value)}
          />
          <ToggleRow
            divider
            label="Look up product names"
            hint="Sends barcode numbers to Open Food Facts."
            value={lookupProducts}
            onChange={(value) => setPref('lookupProducts', value)}
          />
          <ToggleRow
            divider
            label="Haptic feedback"
            hint="Small vibrations on taps and results."
            value={haptics}
            onChange={(value) => setPref('haptics', value)}
          />
        </Section>

        <Section title="Your data" index={2}>
          <LinkRow Icon={HardDriveDownload} label="Back up" hint="History and My codes, as one file" onPress={backUp} />
          <LinkRow divider Icon={HardDriveUpload} label="Restore" hint="Add from a backup file" onPress={restore} />
        </Section>

        <Section title="More" index={3}>
          <LinkRow
            Icon={Globe}
            label="Browser settings"
            hint="Search, privacy and pages"
            onPress={() => router.push('/browser-settings')}
          />
          <LinkRow divider Icon={Sparkles} label="How GlobalQR works" hint="Watch the short tour again" onPress={showIntro} />
          {count > 0 && (
            <LinkRow divider Icon={Trash2} label="Clear scan history" hint={`${count} saved`} onPress={confirmClear} />
          )}
        </Section>

        <AppInfo index={4} />
      </Animated.ScrollView>
      <Header title="Settings" scrollY={scrollY} />
    </Screen>
  )
}
