import * as Haptics from 'expo-haptics'
import { useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { Download, ScanLine, Star, Trash2, X } from 'lucide-react-native'
import { useRef, useState } from 'react'
import { Alert, Modal, ScrollView, SectionList, type SectionListProps } from 'react-native'
import Animated from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useScanStore, type ScanHistoryItem } from '../../../store/useScanStore'
import { Header, useCollapsingHeader, useHeaderHeight } from '../../../ui/Header'
import { Input } from '../../../ui/Input'
import { usePalette } from '../../../ui/palette'
import { Body, Box, Button, IconButton, Label, Muted, Row, Screen, Tappable, Title, TypeTile } from '../../../ui/primitives'
import { headline, QR_TYPES } from '../../../ui/qrTypes'
import { toCsv } from '../../../utils/payloads'
import type { QRType } from '../../../utils/qrParser'
import { shareFile } from '../../../utils/shareFile'

const AnimatedSectionList = Animated.createAnimatedComponent(
  SectionList as React.ComponentType<SectionListProps<ScanHistoryItem, { title: string }>>
)

const PINNED = 112

function day(timestamp: number) {
  const date = new Date(timestamp)
  const today = new Date()
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1)
  if (date.toDateString() === today.toDateString()) return 'Today'
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday'
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })
}

function sections(items: ScanHistoryItem[]) {
  const groups = new Map<string, ScanHistoryItem[]>()
  for (const item of items) {
    const key = day(item.timestamp)
    groups.set(key, [...(groups.get(key) ?? []), item])
  }
  return [...groups].map(([title, data]) => ({ title, data }))
}

function exportCsv(items: ScanHistoryItem[]) {
  const rows = items.map((s) => [new Date(s.timestamp).toISOString(), s.type, s.raw, s.note ?? '', s.favourite ? 'yes' : ''])
  const run = () =>
    shareFile('globalqr-history.csv', toCsv([['time', 'type', 'content', 'note', 'starred'], ...rows]), 'text/csv').catch(() =>
      Alert.alert('Could not export', 'Please try again.')
    )
  Alert.alert('Export history?', 'The file holds everything shown, including any Wi-Fi passwords.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Export', onPress: run },
  ])
}

function NoteEditor({ item, onClose }: { item: ScanHistoryItem; onClose: () => void }) {
  const update = useScanStore((s) => s.updateHistoryItem)
  const [note, setNote] = useState(item.note ?? '')
  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <Box flex={1} justifyContent="center" padding={24} backgroundColor="rgba(0,0,0,0.6)">
        <Box gap={16} padding={20} borderRadius={24} backgroundColor="background">
          <Label>Note</Label>
          <Input autoFocus value={note} onChangeText={setNote} placeholder="For example, office Wi-Fi" maxLength={120} />
          <Row gap={12}>
            <Button flex={1} kind="secondary" onPress={onClose}>
              Cancel
            </Button>
            <Button
              flex={1}
              onPress={() => {
                update(item.id, { note: note.trim() })
                onClose()
              }}
            >
              Save
            </Button>
          </Row>
        </Box>
      </Box>
    </Modal>
  )
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Tappable
      height={40}
      paddingHorizontal={16}
      borderRadius={999}
      justifyContent="center"
      backgroundColor={active ? 'ink' : 'raised'}
      role="button"
      aria-selected={active}
      onPress={onPress}
    >
      <Label fontSize={14} color={active ? 'onInk' : 'color'}>
        {label}
      </Label>
    </Tappable>
  )
}

export default function HistoryScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const palette = usePalette()
  const { scanHistory, clearHistory, removeFromHistory, setCurrentScan, updateHistoryItem } = useScanStore()
  const [filter, setFilter] = useState<QRType | null>(null)
  const [query, setQuery] = useState('')
  const [starred, setStarred] = useState(false)
  const [editing, setEditing] = useState<ScanHistoryItem | null>(null)

  const types = [...new Set(scanHistory.map((s) => s.type))]
  const active = filter && types.includes(filter) ? filter : null
  const needle = query.trim().toLowerCase()
  const visible = scanHistory.filter(
    (s) =>
      (!active || s.type === active) &&
      (!starred || s.favourite) &&
      (!needle || `${s.raw} ${s.note ?? ''}`.toLowerCase().includes(needle))
  )

  const hasTools = scanHistory.length > 0
  const { scrollY, onScroll, reset } = useCollapsingHeader()
  const headerHeight = useHeaderHeight(hasTools ? PINNED : 0)
  const list = useRef<any>(null)

  const choose = (type: QRType | null) => {
    setFilter(type)
    list.current?.getScrollResponder()?.scrollTo({ y: 0, animated: false })
    reset()
  }

  const confirmClear = () =>
    Alert.alert('Clear history?', 'All saved scans will be removed from this device.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear all', style: 'destructive', onPress: () => clearHistory() },
    ])

  return (
    <Screen>
      <StatusBar style="auto" />
      <AnimatedSectionList
        ref={list}
        onScroll={onScroll}
        scrollEventThrottle={16}
        sections={sections(visible)}
        keyExtractor={(item) => item.id}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: headerHeight,
          paddingHorizontal: 20,
          paddingBottom: insets.bottom + 24,
        }}
        renderSectionHeader={({ section }) => (
          <Muted paddingTop={16} paddingBottom={8} role="heading">
            {section.title}
          </Muted>
        )}
        renderItem={({ item }) => {
          const { label, tint, Icon } = QR_TYPES[item.type] ?? QR_TYPES.TEXT
          const title = headline(item.type, item.data ?? {}, item.raw)
          return (
            <Row gap={8} marginBottom={8} padding={12} borderRadius={20} backgroundColor="surface" borderWidth={1} borderColor="line">
              <Tappable
                flex={1}
                flexDirection="row"
                alignItems="center"
                gap={12}
                role="button"
                aria-label={`${title}. Long press to add a note`}
                onLongPress={() => setEditing(item)}
                onPress={() => {
                  Haptics.selectionAsync()
                  setCurrentScan(item)
                  router.push('/result')
                }}
              >
                <TypeTile Icon={Icon} tint={tint} />
                <Box flex={1}>
                  <Label numberOfLines={1}>{title}</Label>
                  {item.note ? <Muted numberOfLines={1}>{item.note}</Muted> : null}
                  <Muted numberOfLines={1}>
                    {label} · {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Muted>
                </Box>
              </Tappable>
              <IconButton
                Icon={Star}
                label={item.favourite ? `Unstar ${title}` : `Star ${title}`}
                size={40}
                background={item.favourite ? 'accent' : 'transparent'}
                color={item.favourite ? palette.onAccent : palette.muted}
                onPress={() => updateHistoryItem(item.id, { favourite: !item.favourite })}
              />
              <IconButton
                Icon={X}
                label={`Delete ${title}`}
                size={40}
                background="transparent"
                color={palette.muted}
                onPress={() => removeFromHistory(item.id)}
              />
            </Row>
          )
        }}
        ListEmptyComponent={
          scanHistory.length > 0 ? (
            <Body color="muted" textAlign="center" paddingTop={48}>
              Nothing matches.
            </Body>
          ) : (
          <Box flex={1} alignItems="center" justifyContent="center" gap={16} paddingBottom={64}>
            <TypeTile Icon={ScanLine} tint={palette.accent} size={88} />
            <Title>No scans yet</Title>
            <Body color="muted" textAlign="center">
              Codes you scan are saved here, on this device only.
            </Body>
            <Button onPress={() => router.back()}>Start scanning</Button>
          </Box>
          )
        }
      />

      <Header
        title="History"
        scrollY={scrollY}
        below={hasTools ? PINNED : 0}
        right={
          scanHistory.length > 0 ? (
            <IconButton Icon={Trash2} label="Clear history" color={palette.danger} onPress={confirmClear} />
          ) : null
        }
      >
        {hasTools && (
          <Box gap={8}>
            <Box paddingHorizontal={20}>
              <Input value={query} onChangeText={setQuery} placeholder="Search history" aria-label="Search history" />
            </Box>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
              <Chip label="All" active={!active && !starred} onPress={() => { setStarred(false); choose(null) }} />
              <Chip label="Starred" active={starred} onPress={() => setStarred((on) => !on)} />
              {types.map((type) => (
                <Chip key={type} label={QR_TYPES[type].short} active={active === type} onPress={() => choose(type)} />
              ))}
              <Tappable
                height={40}
                flexDirection="row"
                alignItems="center"
                gap={8}
                paddingHorizontal={16}
                borderRadius={999}
                backgroundColor="raised"
                role="button"
                onPress={() => exportCsv(visible)}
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
