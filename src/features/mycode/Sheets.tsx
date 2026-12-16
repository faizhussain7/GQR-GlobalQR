import { Delete, X } from 'lucide-react-native'
import { useEffect, useState, type ReactNode } from 'react'
import { BackHandler, Keyboard, Platform } from 'react-native'
import Animated, { Easing, FadeOutDown, SlideInDown } from 'react-native-reanimated'
import * as Haptics from '../../ui/haptics'
import { Input } from '../../ui/Input'
import { Box, Button, IconButton, Label, Row, Tappable, Title } from '../../ui/primitives'
import { isAmount } from '../../utils/upi'
import { INK, SOFT } from './Faces'

const QUICK = ['50', '100', '200', '500', '1000']
const KEYS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['.', '0', 'del'],
]
const NAMES = ['Personal', 'Shop', 'Home', 'Work']

export function useKeyboardHeight() {
  const [height, setHeight] = useState(0)
  useEffect(() => {
    const ios = Platform.OS === 'ios'
    const shown = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', (event) =>
      setHeight(event.endCoordinates.height)
    )
    const hidden = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', () => setHeight(0))
    return () => {
      shown.remove()
      hidden.remove()
    }
  }, [])
  return height
}

function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose()
      return true
    })
    return () => subscription.remove()
  }, [onClose])

  return (
    <Animated.View entering={SlideInDown.duration(260).easing(Easing.out(Easing.cubic))} exiting={FadeOutDown.duration(160)}>
      <Box marginHorizontal={12} paddingHorizontal={16} paddingBottom={16} paddingTop={10} gap={12} borderRadius={32} backgroundColor="#FFFFFF">
        <Box alignSelf="center" width={40} height={4} borderRadius={2} backgroundColor={SOFT as any} />
        <Row justifyContent="space-between">
          <Label color={INK}>{title}</Label>
          <IconButton Icon={X} label="Close" size={36} color={INK} background={SOFT} onPress={onClose} />
        </Row>
        {children}
      </Box>
    </Animated.View>
  )
}

function Pill({ text, active, onPress }: { text: string; active: boolean; onPress: () => void }) {
  return (
    <Tappable
      flex={1}
      height={38}
      borderRadius={999}
      alignItems="center"
      justifyContent="center"
      backgroundColor={(active ? INK : SOFT) as any}
      role="button"
      aria-selected={active}
      onPress={() => {
        Haptics.selectionAsync()
        onPress()
      }}
    >
      <Label fontSize={13} color={(active ? '#FFFFFF' : INK) as any}>
        {text}
      </Label>
    </Tappable>
  )
}

export function AmountSheet({
  value,
  onChange,
  onClose,
}: {
  value: string
  onChange: (value: string) => void
  onClose: () => void
}) {
  const [text, setText] = useState(value)

  const write = (next: string) => {
    if (!/^\d{0,6}(\.\d{0,2})?$/.test(next)) return
    setText(next)
    onChange(isAmount(next) ? next : '')
  }
  const press = (key: string) => {
    Haptics.selectionAsync()
    if (key === 'del') write(text.slice(0, -1))
    else if (key === '.') write(text ? `${text}.` : '0.')
    else write(text === '0' ? key : text + key)
  }

  return (
    <Sheet title="Ask for an amount" onClose={onClose}>
      <Title color={(text ? INK : '#A8AAB0') as any} fontSize={40} lineHeight={1.15} textAlign="center">
        ₹{text || '0'}
      </Title>
      <Row gap={6}>
        {QUICK.map((item) => (
          <Pill key={item} text={`₹${item}`} active={text === item} onPress={() => write(item)} />
        ))}
      </Row>
      <Box gap={6}>
        {KEYS.map((row) => (
          <Row key={row[0]} gap={6}>
            {row.map((key) => (
              <Tappable
                key={key}
                flex={1}
                height={46}
                borderRadius={16}
                alignItems="center"
                justifyContent="center"
                backgroundColor="#F5F5F0"
                role="button"
                aria-label={key === 'del' ? 'Delete' : key}
                onPress={() => press(key)}
                onLongPress={key === 'del' ? () => write('') : undefined}
              >
                {key === 'del' ? (
                  <Delete size={22} color={INK} />
                ) : (
                  <Title color={INK} fontSize={22}>
                    {key}
                  </Title>
                )}
              </Tappable>
            ))}
          </Row>
        ))}
      </Box>
      <Button onPress={onClose}>{isAmount(text) ? 'Done' : 'No amount'}</Button>
    </Sheet>
  )
}

export function NameSheet({
  value,
  onSave,
  onClose,
}: {
  value: string
  onSave: (value: string) => void
  onClose: () => void
}) {
  const [text, setText] = useState(value)
  return (
    <Sheet title="Name this code" onClose={onClose}>
      <Input
        autoFocusNative
        maxLength={24}
        returnKeyType="done"
        placeholder="Name"
        aria-label="Name for this code"
        value={text}
        onChangeText={setText}
        onSubmitEditing={() => onSave(text.trim())}
      />
      <Row gap={6}>
        {NAMES.map((item) => (
          <Pill key={item} text={item} active={text === item} onPress={() => setText(item)} />
        ))}
      </Row>
      <Button onPress={() => onSave(text.trim())}>Save name</Button>
    </Sheet>
  )
}
