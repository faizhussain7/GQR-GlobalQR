import * as Haptics from 'expo-haptics'
import { useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { ScanLine, Trash2, X } from 'lucide-react-native'
import { useRef, useState } from 'react'
import { Alert, ScrollView, SectionList, type SectionListProps } from 'react-native'
import Animated from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useScanStore, type ScanHistoryItem } from '../../../store/useScanStore'
import { Header, useCollapsingHeader, useHeaderHeight } from '../../../ui/Header'
import { usePalette } from '../../../ui/palette'
import { Body, Box, Button, IconButton, Label, Muted, Row, Screen, Tappable, Title, TypeTile } from '../../../ui/primitives'
import { headline, QR_TYPES } from '../../../ui/qrTypes'
import type { QRType } from '../../../utils/qrParser'

const AnimatedSectionList = Animated.createAnimatedComponent(
  SectionList as React.ComponentType<SectionListProps<ScanHistoryItem, { title: string }>>
)

const CHIPS = 56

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
  const { scanHistory, clearHistory, removeFromHistory, setCurrentScan } = useScanStore()
  const [filter, setFilter] = useState<QRType | null>(null)

  const types = [...new Set(scanHistory.map((s) => s.type))]
  const active = filter && types.includes(filter) ? filter : null
  const visible = active ? scanHistory.filter((s) => s.type === active) : scanHistory

  const hasChips = types.length > 1
  const { scrollY, onScroll, reset } = useCollapsingHeader()
  const headerHeight = useHeaderHeight(hasChips ? CHIPS : 0)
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
          const title = headline(item.type, item.data, item.raw)
          return (
            <Row gap={8} marginBottom={8} padding={12} borderRadius={20} backgroundColor="surface" borderWidth={1} borderColor="line">
              <Tappable
                flex={1}
                flexDirection="row"
                alignItems="center"
                gap={12}
                role="button"
                onPress={() => {
                  Haptics.selectionAsync()
                  setCurrentScan(item)
                  router.push('/result')
                }}
              >
                <TypeTile Icon={Icon} tint={tint} />
                <Box flex={1}>
                  <Label numberOfLines={1}>{title}</Label>
                  <Muted numberOfLines={1}>
                    {label} · {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Muted>
                </Box>
              </Tappable>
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
          <Box flex={1} alignItems="center" justifyContent="center" gap={16} paddingBottom={64}>
            <TypeTile Icon={ScanLine} tint={palette.accent} size={88} />
            <Title>No scans yet</Title>
            <Body color="muted" textAlign="center">
              Codes you scan are saved here, on this device only.
            </Body>
            <Button onPress={() => router.back()}>Start scanning</Button>
          </Box>
        }
      />

      <Header
        title="History"
        scrollY={scrollY}
        below={hasChips ? CHIPS : 0}
        right={
          scanHistory.length > 0 ? (
            <IconButton Icon={Trash2} label="Clear history" color={palette.danger} onPress={confirmClear} />
          ) : null
        }
      >
        {hasChips && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
            <Chip label="All" active={!active} onPress={() => choose(null)} />
            {types.map((type) => (
              <Chip key={type} label={QR_TYPES[type].short} active={active === type} onPress={() => choose(type)} />
            ))}
          </ScrollView>
        )}
      </Header>
    </Screen>
  )
}
