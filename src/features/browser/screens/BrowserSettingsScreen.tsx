import { StatusBar } from 'expo-status-bar'
import { Alert, Platform, Switch } from 'react-native'
import Animated from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { SEARCH_ENGINES, useBrowserStore, type BrowserSettings, type SearchEngine } from '../../../store/useBrowserStore'
import { Header, useCollapsingHeader, useHeaderHeight } from '../../../ui/Header'
import { usePalette } from '../../../ui/palette'
import { Box, Button, Card, Label, Muted, Row, Screen, Tappable } from '../../../ui/primitives'

type Toggle = { [K in keyof BrowserSettings]: BrowserSettings[K] extends boolean ? K : never }[keyof BrowserSettings]

const GROUPS: { title: string; rows: { key: Toggle; label: string; hint: string; android?: boolean }[] }[] = [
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

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Tappable
      height={40}
      paddingHorizontal={16}
      borderRadius={999}
      justifyContent="center"
      backgroundColor={active ? 'ink' : 'raised'}
      role="radio"
      aria-checked={active}
      onPress={onPress}
    >
      <Label fontSize={14} color={active ? 'onInk' : 'color'}>
        {label}
      </Label>
    </Tappable>
  )
}

const confirm = (title: string, run: () => void) =>
  Alert.alert(title, 'This cannot be undone.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Clear', style: 'destructive', onPress: run },
  ])

export default function BrowserSettingsScreen() {
  const insets = useSafeAreaInsets()
  const palette = usePalette()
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
        <Row flexWrap="wrap" gap={8}>
          {(Object.keys(SEARCH_ENGINES) as SearchEngine[]).map((engine) => (
            <Chip
              key={engine}
              label={SEARCH_ENGINES[engine].label}
              active={settings.searchEngine === engine}
              onPress={() => set('searchEngine', engine)}
            />
          ))}
        </Row>

        {GROUPS.map((group) => (
          <Box key={group.title} gap={8}>
            <Muted role="heading">{group.title}</Muted>
            <Card paddingVertical={6}>
              {group.rows
                .filter((row) => !row.android || Platform.OS === 'android')
                .map((row, i) => (
                  <Row key={row.key} gap={12} paddingVertical={12} borderTopWidth={i ? 1 : 0} borderColor="line">
                    <Box flex={1}>
                      <Label>{row.label}</Label>
                      <Muted>{row.hint}</Muted>
                    </Box>
                    <Switch
                      value={settings[row.key]}
                      onValueChange={(value) => set(row.key, value)}
                      trackColor={{ true: palette.accent, false: palette.line }}
                      thumbColor={Platform.OS === 'android' ? palette.ink : undefined}
                      accessibilityLabel={row.label}
                    />
                  </Row>
                ))}
            </Card>
          </Box>
        ))}

        {Platform.OS === 'android' && (
          <>
            <Muted role="heading">Text size</Muted>
            <Row gap={8}>
              {[85, 100, 115, 130].map((zoom) => (
                <Chip key={zoom} label={`${zoom}%`} active={settings.textZoom === zoom} onPress={() => set('textZoom', zoom)} />
              ))}
            </Row>
          </>
        )}

        <Muted role="heading">Browsing data</Muted>
        <Button kind="danger" onPress={() => confirm('Clear browsing history?', clearHistory)}>
          Clear history
        </Button>
        <Button kind="danger" onPress={() => confirm('Remove all bookmarks?', clearBookmarks)}>
          Clear bookmarks
        </Button>
      </Animated.ScrollView>
      <Header title="Browser settings" scrollY={scrollY} />
    </Screen>
  )
}
