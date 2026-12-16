import { PenLine, X } from 'lucide-react-native'
import { ScrollView } from 'react-native'
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated'
import * as Haptics from '../../ui/haptics'
import { Box, IconButton, Label, Row, Tappable } from '../../ui/primitives'
import { INK, SOFT } from './Faces'
import { SHAPES, type Shape } from './qrPath'
import { THEMES, type Theme, type ThemeId } from './themes'

const NAMES: Record<Shape, string> = { liquid: 'Liquid', dots: 'Dots', square: 'Classic' }

export function StylePanel({
  theme,
  shape,
  onTheme,
  onShape,
  onRename,
  onClose,
}: {
  onRename: () => void
  theme: Theme
  shape: Shape
  onTheme: (id: ThemeId) => void
  onShape: (shape: Shape) => void
  onClose: () => void
}) {
  return (
    <Animated.View entering={FadeInDown.duration(220)} exiting={FadeOutDown.duration(160)}>
      <Box marginHorizontal={16} padding={16} gap={14} borderRadius={28} backgroundColor="#FFFFFF">
        <Row justifyContent="space-between">
          <Label color={INK}>Make it yours</Label>
          <Row gap={8}>
            <IconButton Icon={PenLine} label="Name this code" size={36} color={INK} background={SOFT} onPress={onRename} />
            <IconButton Icon={X} label="Close style options" size={36} color={INK} background={SOFT} onPress={onClose} />
          </Row>
        </Row>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14 }}>
          {THEMES.map((item) => {
            const active = item.id === theme.id
            return (
              <Tappable
                key={item.id}
                alignItems="center"
                gap={4}
                role="button"
                aria-label={`${item.name} colour`}
                aria-selected={active}
                onPress={() => {
                  Haptics.selectionAsync()
                  onTheme(item.id)
                }}
              >
                <Box
                  width={44}
                  height={44}
                  borderRadius={22}
                  borderWidth={3}
                  borderColor={(active ? INK : SOFT) as any}
                  backgroundColor={item.from as any}
                  alignItems="center"
                  justifyContent="center"
                >
                  <Box width={16} height={16} borderRadius={8} backgroundColor={item.glow as any} />
                </Box>
                <Label fontSize={12} color={INK}>
                  {item.name}
                </Label>
              </Tappable>
            )
          })}
        </ScrollView>
        <Row gap={8}>
          {SHAPES.map((item) => {
            const active = item === shape
            return (
              <Tappable
                key={item}
                flex={1}
                height={40}
                borderRadius={999}
                alignItems="center"
                justifyContent="center"
                backgroundColor={(active ? INK : SOFT) as any}
                role="button"
                aria-selected={active}
                onPress={() => {
                  Haptics.selectionAsync()
                  onShape(item)
                }}
              >
                <Label fontSize={14} color={(active ? '#FFFFFF' : INK) as any}>
                  {NAMES[item]}
                </Label>
              </Tappable>
            )
          })}
        </Row>
      </Box>
    </Animated.View>
  )
}
