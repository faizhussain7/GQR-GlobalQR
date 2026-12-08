import { FlashList } from '@shopify/flash-list'
import * as Haptics from '../../../ui/haptics'
import { useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { Download, ScanLine, Trash2 } from 'lucide-react-native'
import { useCallback, useDeferredValue, useMemo, useRef, useState } from 'react'
import { ScrollView } from 'react-native'
import Animated, { FadeIn } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useScanStore, type ScanHistoryItem } from '../../../store/useScanStore'
import { Dialog, showDialog } from '../../../ui/dialog'
import { Header, useCollapsingHeader, useHeaderHeight } from '../../../ui/Header'
import { Input } from '../../../ui/Input'
import { usePalette } from '../../../ui/palette'
import { Body, Box, Button, Chip, IconButton, Label, Muted, Row, Screen, Tappable, Title, TypeTile } from '../../../ui/primitives'
import { QR_TYPES } from '../../../ui/qrTypes'
import { Segmented } from '../../../ui/Segmented'
import { toCsv } from '../../../utils/payloads'
import type { QRType } from '../../../utils/qrParser'
import { shareFile } from '../../../utils/shareFile'
import { HistoryRow } from '../HistoryRow'
import { filterEntries, prepare, toRows, type Entry, type Row as ListRow } from '../historyList'

const AnimatedList = Animated.createAnimatedComponent(FlashList) as unknown as React.ComponentType<any>

const PINNED = 112

const keyOf = (row: ListRow) => (typeof row === 'string' ? row : row.item.id)
// Headings and scans are recycled separately.
const typeOf = (row: ListRow) => (typeof row === 'string' ? 'heading' : 'scan')

const remove = (id: string) => {
  useScanStore.getState().removeFromHistory(id)
}

const toggleStar = (id: string) => {
  const { scanHistory, updateHistoryItem } = useScanStore.getState()
  Haptics.selectionAsync()
  updateHistoryItem(id, { favourite: !scanHistory.find((scan) => scan.id === id)?.favourite })
}

function exportCsv(items: ScanHistoryItem[]) {
  const rows = items.map((s) => [new Date(s.timestamp).toISOString(), s.type, s.raw, s.note ?? '', s.favourite ? 'yes' : ''])
  const run = () =>
    shareFile('globalqr-history.csv', toCsv([['time', 'type', 'content', 'note', 'starred'], ...rows]), 'text/csv').catch(() =>
      showDialog('Could not export', 'Please try again.')
    )
  showDialog('Export history?', 'The file holds everything shown, including any Wi-Fi passwords.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Export', onPress: run },
  ])
}

const confirmClear = () =>
  showDialog('Clear history?', 'All saved scans will be removed from this device.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Clear all', style: 'destructive', onPress: () => useScanStore.getState().clearHistory() },
  ])

function NoteEditor({ item, onClose }: { item: ScanHistoryItem; onClose: () => void }) {
  const update = useScanStore((s) => s.updateHistoryItem)
  const [note, setNote] = useState(item.note ?? '')
  const save = () => {
    update(item.id, { note: note.trim() })
    onClose()
  }

  return (
    <Dialog onClose={onClose} title="Note" message="Add a few words to find this scan again." lift={220}>
      <Input
        autoFocusNative
        value={note}
        onChangeText={setNote}
        onSubmitEditing={save}
        placeholder="For example, office Wi-Fi"
        aria-label="Note"
        maxLength={120}
      />
      <Row gap={12}>
        <Button flex={1} kind="secondary" onPress={onClose}>
          Cancel
        </Button>
        <Button flex={1} onPress={save}>
          Save
        </Button>
      </Row>
    </Dialog>
  )
}

export default function HistoryScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const palette = usePalette()
  const scanHistory = useScanStore((s) => s.scanHistory)
  const [type, setType] = useState<QRType | null>(null)
  const [starred, setStarred] = useState(false)
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<ScanHistoryItem | null>(null)
  const [opening, setOpening] = useState<string | null>(null)

  const entries = useMemo(() => scanHistory.map(prepare), [scanHistory])
  const types = useMemo(() => [...new Set(scanHistory.map((s) => s.type))], [scanHistory])
  const active = type && types.includes(type) ? type : null

  // The field and the pills respond at once; the list catches up just after.
  const filter = useMemo(() => ({ type: active, starred, query }), [active, starred, query])
  const applied = useDeferredValue(filter)
  const visible = useMemo(() => filterEntries(entries, applied), [entries, applied])
  const rows = useMemo(() => toRows(visible), [visible])
  const filtered = active !== null || starred || query.trim() !== ''

  const hasTools = scanHistory.length > 0
  const { scrollY, onScroll, reset } = useCollapsingHeader()
  const headerHeight = useHeaderHeight(hasTools ? PINNED : 0)
  const list = useRef<any>(null)

  const toTop = () => {
    list.current?.scrollToOffset({ offset: 0, animated: false })
    reset()
  }

  const open = useCallback(
    (entry: Entry) => {
      Haptics.selectionAsync()
      useScanStore.getState().setCurrentScan(entry.item)
      setOpening(entry.item.id)
      // One frame so the row has its transition tags before the screen changes.
      requestAnimationFrame(() => router.push({ pathname: '/result', params: { from: 'history' } }))
    },
    [router]
  )

  const note = useCallback((entry: Entry) => setEditing(entry.item), [])

  const renderItem = useCallback(
    ({ item: row }: { item: ListRow }) =>
      typeof row === 'string' ? (
        <Muted paddingTop={16} paddingBottom={8} role="heading">
          {row}
        </Muted>
      ) : (
        <HistoryRow
          entry={row}
          palette={palette}
          opening={opening === row.item.id}
          onOpen={open}
          onNote={note}
          onStar={toggleStar}
          onDelete={remove}
        />
      ),
    [palette, opening, open, note]
  )

  return (
    <Screen>
      <StatusBar style="auto" />
      <AnimatedList
        ref={list}
        data={rows}
        renderItem={renderItem}
        keyExtractor={keyOf}
        getItemType={typeOf}
        extraData={renderItem}
        maintainVisibleContentPosition={{ disabled: true }}
        onScroll={onScroll}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingTop: headerHeight, paddingHorizontal: 20, paddingBottom: insets.bottom + 24 }}
        ListEmptyComponent={
          <Animated.View entering={FadeIn.duration(220)}>
            {scanHistory.length > 0 ? (
              <Box alignItems="center" gap={16} paddingTop={48}>
                <Body color="muted">Nothing matches.</Body>
                {filtered && (
                  <Button
                    kind="secondary"
                    onPress={() => {
                      setType(null)
                      setStarred(false)
                      setQuery('')
                    }}
                  >
                    Clear filters
                  </Button>
                )}
              </Box>
            ) : (
              <Box alignItems="center" gap={16} paddingTop={96}>
                <TypeTile Icon={ScanLine} tint={palette.accent} size={88} />
                <Title>No scans yet</Title>
                <Body color="muted" textAlign="center">
                  Codes you scan are saved here, on this device only.
                </Body>
                <Button onPress={() => router.back()}>Start scanning</Button>
              </Box>
            )}
          </Animated.View>
        }
      />

      <Header
        title="History"
        scrollY={scrollY}
        below={hasTools ? PINNED : 0}
        right={hasTools ? <IconButton Icon={Trash2} label="Clear history" color={palette.danger} onPress={confirmClear} /> : null}
      >
        {hasTools && (
          <Box gap={8}>
            <Box paddingHorizontal={20}>
              <Input
                value={query}
                onChangeText={(text: string) => {
                  setQuery(text)
                  toTop()
                }}
                placeholder="Search history"
                aria-label="Search history"
              />
            </Box>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
            >
              <Segmented
                options={[
                  { value: 'all', label: 'All' },
                  ...types.map((t) => ({ value: t as string, label: QR_TYPES[t].short })),
                ]}
                value={active ?? 'all'}
                onChange={(next) => {
                  setType(next === 'all' ? null : (next as QRType))
                  toTop()
                }}
              />
              <Chip
                label="Starred"
                active={starred}
                onPress={() => {
                  setStarred((on) => !on)
                  toTop()
                }}
              />
              <Tappable
                height={40}
                flexDirection="row"
                alignItems="center"
                gap={8}
                paddingHorizontal={16}
                borderRadius={999}
                backgroundColor="raised"
                role="button"
                onPress={() => exportCsv(visible.map((entry) => entry.item))}
              >
                <Download size={16} color={palette.color} />
                <Label fontSize={14}>Export</Label>
              </Tappable>
            </ScrollView>
          </Box>
        )}
      </Header>

      {editing && <NoteEditor item={editing} onClose={() => setEditing(null)} />}
    </Screen>
  )
}
