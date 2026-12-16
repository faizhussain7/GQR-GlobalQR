import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated'
import * as Haptics from '../../ui/haptics'
import { Label, Tappable } from '../../ui/primitives'
import { formatAmount } from '../../utils/upi'
import { INK } from './Faces'

const QUICK = ['50', '100', '500']

export function AmountChips({
  value,
  color,
  onPick,
  onOther,
}: {
  value: string
  color: string
  onPick: (value: string) => void
  onOther: () => void
}) {
  const custom = value !== '' && !QUICK.includes(value)
  const chips = [...QUICK, 'other']

  return (
    <Animated.View entering={FadeIn} style={{ flexDirection: 'row', gap: 8 }}>
      {chips.map((chip) => {
        const other = chip === 'other'
        const active = other ? custom : value === chip
        const text = other ? (custom ? formatAmount(value) : 'Other') : `₹${chip}`
        return (
          <Animated.View key={chip} layout={LinearTransition.duration(200)}>
            <Tappable
              height={40}
              minWidth={64}
              paddingHorizontal={14}
              borderRadius={999}
              alignItems="center"
              justifyContent="center"
              backgroundColor={(active ? color : '#FFFFFF') as any}
              role="button"
              aria-selected={active}
              aria-label={other ? 'Another amount' : `Ask for ${chip} rupees`}
              onPress={() => {
                Haptics.selectionAsync()
                if (other) onOther()
                else onPick(active ? '' : chip)
              }}
            >
              <Label fontSize={14} color={(active ? '#FFFFFF' : INK) as any}>
                {text}
              </Label>
            </Tappable>
          </Animated.View>
        )
      })}
    </Animated.View>
  )
}
