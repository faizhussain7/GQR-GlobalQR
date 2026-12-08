import * as Haptics from './haptics'
import { useEffect, type ReactNode } from 'react'
import { BackHandler, StyleSheet } from 'react-native'
import Animated, { FadeIn } from 'react-native-reanimated'
import { create } from 'zustand'
import { leave, pop } from './motion'
import { Body, Box, Button, Title } from './primitives'

type DialogAction = { text: string; style?: 'cancel' | 'destructive'; onPress?: () => void }

type Request = { id: number; title: string; message?: string; actions: DialogAction[] }

const useDialogs = create<{ queue: Request[] }>(() => ({ queue: [] }))
let lastId = 0

/** Same arguments as React Native's Alert.alert, drawn with Tamagui. */
export function showDialog(title: string, message?: string, actions: DialogAction[] = [{ text: 'OK' }]) {
  useDialogs.setState((s) => ({ queue: [...s.queue, { id: ++lastId, title, message, actions }] }))
}

export function Dialog({
  onClose,
  title,
  message,
  children,
  lift = 0,
}: {
  /** Android back button. */
  onClose: () => void
  title: string
  message?: string
  children: ReactNode
  /** Space kept free below the card, for the keyboard. */
  lift?: number
}) {
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose()
      return true
    })
    return () => subscription.remove()
  }, [onClose])

  return (
    <Animated.View
      entering={FadeIn.duration(160)}
      exiting={leave}
      accessibilityViewIsModal
      style={[styles.overlay, { paddingBottom: 24 + lift }]}
    >
      <Animated.View entering={pop()} style={styles.card}>
        <Box
          role="alertdialog"
          gap={16}
          padding={24}
          borderRadius={28}
          borderWidth={1}
          borderColor="line"
          backgroundColor="background"
        >
          <Box gap={8}>
            <Title fontSize={22} role="heading">
              {title}
            </Title>
            {message ? <Body color="muted">{message}</Body> : null}
          </Box>
          {children}
        </Box>
      </Animated.View>
    </Animated.View>
  )
}

const dismiss = (action?: DialogAction) => {
  useDialogs.setState((s) => ({ queue: s.queue.slice(1) }))
  action?.onPress?.()
}

const cancel = () => dismiss(useDialogs.getState().queue[0]?.actions.find((action) => action.style === 'cancel'))

export function DialogHost() {
  const request = useDialogs((s) => s.queue[0])
  if (!request) return null

  // The main action sits first, Cancel last.
  const actions = [...request.actions].sort((a, b) => Number(a.style === 'cancel') - Number(b.style === 'cancel'))

  return (
    <Dialog key={request.id} onClose={cancel} title={request.title} message={request.message}>
      <Box gap={8}>
        {actions.map((action) => (
          <Button
            key={action.text}
            kind={action.style === 'destructive' ? 'danger' : action.style === 'cancel' ? 'secondary' : 'primary'}
            onPress={() => {
              if (action.style === 'destructive') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
              dismiss(action)
            }}
          >
            {action.text}
          </Button>
        ))}
      </Box>
    </Dialog>
  )
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  card: { width: '100%', maxWidth: 420 },
})
