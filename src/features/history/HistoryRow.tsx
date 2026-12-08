import { styled, View } from '@tamagui/core'
import { Star, X } from 'lucide-react-native'
import { memo } from 'react'
import Animated from 'react-native-reanimated'
import { sharedMove } from '../../ui/motion'
import type { palettes } from '../../ui/palette'
import { Box, Label, Muted, TypeTile } from '../../ui/primitives'
import { QR_TYPES } from '../../ui/qrTypes'
import { SwipeRow } from '../../ui/SwipeRow'
import type { Entry } from './historyList'

// Style-only press feedback. Rows are recycled and numerous, so they carry no animation values of their own.
const Press = styled(View, { cursor: 'pointer', opacity: 'press:0.55' })

export const HistoryRow = memo(function HistoryRow({
  entry,
  palette,
  opening,
  onOpen,
  onNote,
  onStar,
  onDelete,
}: {
  entry: Entry
  palette: typeof palettes.light
  /** Only the row being opened takes part in the shared transition. */
  opening: boolean
  onOpen: (entry: Entry) => void
  onNote: (entry: Entry) => void
  onStar: (id: string) => void
  onDelete: (id: string) => void
}) {
  const { item, title, label, time } = entry
  const { tint, Icon } = QR_TYPES[item.type] ?? QR_TYPES.TEXT

  return (
    <SwipeRow id={item.id} onStar={onStar} onDelete={onDelete}>
      <Animated.View
        sharedTransitionTag={opening ? `scan-card-${item.id}` : undefined}
        sharedTransitionStyle={opening ? sharedMove : undefined}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 4,
          marginBottom: 8,
          padding: 12,
          borderRadius: 20,
          borderWidth: 1,
          borderColor: palette.line,
          backgroundColor: palette.surface,
        }}
      >
        <Press
          flex={1}
          flexDirection="row"
          alignItems="center"
          gap={12}
          role="button"
          aria-label={`${title}. Long press to add a note`}
          onPress={() => onOpen(entry)}
          onLongPress={() => onNote(entry)}
        >
          <TypeTile Icon={Icon} tint={tint} tag={opening ? `scan-tile-${item.id}` : undefined} />
          <Box flex={1}>
            <Label numberOfLines={1}>{title}</Label>
            {item.note ? <Muted numberOfLines={1}>{item.note}</Muted> : null}
            <Muted numberOfLines={1}>
              {label} · {time}
            </Muted>
          </Box>
        </Press>
        <Press
          width={40}
          height={40}
          borderRadius={999}
          alignItems="center"
          justifyContent="center"
          backgroundColor={(item.favourite ? palette.accent : 'transparent') as any}
          role="button"
          aria-label={item.favourite ? `Unstar ${title}` : `Star ${title}`}
          onPress={() => onStar(item.id)}
        >
          <Star size={17} color={item.favourite ? palette.onAccent : palette.muted} />
        </Press>
        <Press
          width={40}
          height={40}
          alignItems="center"
          justifyContent="center"
          role="button"
          aria-label={`Delete ${title}`}
          onPress={() => onDelete(item.id)}
        >
          <X size={17} color={palette.muted} />
        </Press>
      </Animated.View>
    </SwipeRow>
  )
})
