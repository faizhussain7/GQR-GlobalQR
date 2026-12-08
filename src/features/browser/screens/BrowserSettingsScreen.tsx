import { StatusBar } from 'expo-status-bar'
import { Platform } from 'react-native'
import Animated from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { SEARCH_ENGINES, useBrowserStore, type BrowserSettings, type SearchEngine } from '../../../store/useBrowserStore'
import { Header, useCollapsingHeader, useHeaderHeight } from '../../../ui/Header'
import { Segmented } from '../../../ui/Segmented'
import { Button, Muted, Screen } from '../../../ui/primitives'
import { showDialog } from '../../../ui/dialog'
import { Section, ToggleRow } from '../../../ui/rows'
import { AppInfo } from '../../../ui/AppInfo'

type SwitchKey = { [K in keyof BrowserSettings]: BrowserSettings[K] extends boolean ? K : never }[keyof BrowserSettings]

const GROUPS: { title: string; rows: { key: SwitchKey; label: string; hint: string; android?: boolean }[] }[] = [
  {
    title: 'General',
    rows: [{ key: 'openLinksInApp', label: 'Open scanned links here', hint: 'Otherwise they open in your system browser.' }],
  },
  {
    title: 'Privacy and security',
    rows: [
      { key: 'blockInsecure', label: 'Warn before insecure pages', hint: 'Ask before opening addresses without HTTPS.' },
      { key: 'privateMode', label: 'Private mode', hint: 'No history, and site data is not kept.' },
      { key: 'saveHistory', label: 'Save browsing history', hint: 'Stored on this device only.' },
      { key: 'thirdPartyCookies', label: 'Third-party cookies', hint: 'Lets other sites track you across pages.', android: true },
    ],
  },
  {
    title: 'Pages',
    rows: [
      { key: 'javaScript', label: 'JavaScript', hint: 'Many sites need it to work.' },
      { key: 'desktopSite', label: 'Desktop site', hint: 'Ask sites for their computer layout.' },
    ],
  },
]

const confirm = (title: string, run: () => void) =>
  showDialog(title, 'This cannot be undone.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Clear', style: 'destructive', onPress: run },
  ])

export default function BrowserSettingsScreen() {
  const insets = useSafeAreaInsets()
  const { settings, set, clearHistory, clearBookmarks } = useBrowserStore()
  const { scrollY, onScroll } = useCollapsingHeader()
  const headerHeight = useHeaderHeight()

  return (
    <Screen>
      <StatusBar style="auto" />
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingTop: headerHeight, paddingHorizontal: 20, paddingBottom: insets.bottom + 24, gap: 12 }}
      >
        <Muted role="heading">Search engine</Muted>
        <Segmented
          wrap
          options={(Object.keys(SEARCH_ENGINES) as SearchEngine[]).map((key) => ({
            value: key,
            label: SEARCH_ENGINES[key].label,
          }))}
          value={settings.searchEngine}
          onChange={(engine) => set('searchEngine', engine)}
        />

        {GROUPS.map((group, index) => (
          <Section key={group.title} title={group.title} index={index}>
            {group.rows
              .filter((row) => !row.android || Platform.OS === 'android')
              .map((row, i) => (
                <ToggleRow
                  key={row.key}
                  divider={i > 0}
                  label={row.label}
                  hint={row.hint}
                  value={settings[row.key]}
                  onChange={(value) => set(row.key, value)}
                />
              ))}
          </Section>
        ))}

        {Platform.OS === 'android' && (
          <>
            <Muted role="heading">Text size</Muted>
            <Segmented
              options={[85, 100, 115, 130].map((zoom) => ({ value: zoom, label: `${zoom}%` }))}
              value={settings.textZoom}
              onChange={(zoom) => set('textZoom', zoom)}
            />
          </>
        )}

        <Muted role="heading">Browsing data</Muted>
        <Button kind="danger" onPress={() => confirm('Clear browsing history?', clearHistory)}>
          Clear history
        </Button>
        <Button kind="danger" onPress={() => confirm('Remove all bookmarks?', clearBookmarks)}>
          Clear bookmarks
        </Button>

        <AppInfo />
      </Animated.ScrollView>
      <Header title="Browser settings" scrollY={scrollY} />
    </Screen>
  )
}
