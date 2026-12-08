import { useFocusEffect, useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { ArrowLeft, IndianRupee, Plus, RefreshCw, Share2, Trash2 } from 'lucide-react-native'
import { useCallback, useRef, useState } from 'react'
import { AppState, ScrollView, useWindowDimensions, View } from 'react-native'
import QRCode from 'react-native-qrcode-svg'
import Animated, { FadeInLeft, FadeInRight } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { device } from '../../../../modules/device'
import { MAX_CODES, usePrefsStore } from '../../../store/usePrefsStore'
import { Dock, GLASS } from '../../../ui/Dock'
import { Dialog, showDialog } from '../../../ui/dialog'
import * as Haptics from '../../../ui/haptics'
import { Input } from '../../../ui/Input'
import { rise } from '../../../ui/motion'
import { Body, Box, Button, IconButton, Label, Muted, Row, Tappable, Title } from '../../../ui/primitives'
import { copy } from '../../../ui/toast'
import { shareFile } from '../../../utils/shareFile'
import { buildPayUrl, isAmount } from '../../../utils/upi'
import { Back, describe, Front, INK, SOFT } from '../Faces'
import { FlipCard } from '../FlipCard'

const brighten = (on: boolean) => device?.setFullBrightness?.(on).catch(() => {})

const OFFSCREEN = { position: 'absolute', left: -2000, top: 0 } as const

function AmountDialog({ value, onSet, onClose }: { value: string; onSet: (value: string) => void; onClose: () => void }) {
  const [text, setText] = useState(value)
  const valid = isAmount(text)
  return (
    <Dialog title="Ask for an amount" message="The code will request exactly this much." onClose={onClose} lift={220}>
      <Input
        autoFocusNative
        keyboardType="decimal-pad"
        placeholder="Amount in ₹"
        aria-label="Amount in rupees"
        value={text}
        onChangeText={setText}
      />
      <Box gap={8}>
        <Button onPress={() => (valid ? onSet(text) : showDialog('Enter a valid amount', 'For example 250 or 99.50.'))}>
          Set amount
        </Button>
        <Button kind="secondary" onPress={() => (value ? onSet('') : onClose())}>
          {value ? 'Remove amount' : 'Cancel'}
        </Button>
      </Box>
    </Dialog>
  )
}

export default function MyCodeScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const { width, height } = useWindowDimensions()
  const codes = usePrefsStore((s) => s.myCodes)
  const removeCode = usePrefsStore((s) => s.removeCode)
  const [selected, setSelected] = useState<string>()
  const [step, setStep] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [asking, setAsking] = useState(false)
  const [request, setRequest] = useState({ code: '', value: '' })
  const svg = useRef<any>(null)

  useFocusEffect(
    useCallback(() => {
      brighten(true)
      const subscription = AppState.addEventListener('change', (state) => brighten(state === 'active'))
      return () => {
        subscription.remove()
        brighten(false)
      }
    }, [])
  )

  const index = Math.max(0, codes.indexOf(selected ?? ''))
  const code = codes[index] as string | undefined
  const info = code ? describe(code) : null
  const amount = request.code === code ? request.value : ''
  const shown = code && amount ? buildPayUrl(code, amount) : code
  // A UPI code that already names an amount keeps it.
  const canAsk = info?.type === 'UPI' && !info.data.am
  const size = Math.max(180, Math.min(width - 104, height - 480, 320))

  const open = (next: number, direction: number) => {
    setStep(direction)
    setSelected(codes[next])
    setFlipped(false)
    setRevealed(false)
  }

  const flick = (direction: 1 | -1) => {
    Haptics.selectionAsync()
    open((index + direction + codes.length) % codes.length, direction)
  }

  const flip = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    setFlipped((value) => !value)
    setRevealed(false)
  }

  const hold = () => {
    if (!code || !info) return
    if (info.type === 'UPI') copy(info.data.pa, 'UPI ID copied')
    else if (info.type === 'WIFI') copy(info.data.ssid, 'Network name copied')
    else copy(code, 'Code copied')
  }

  const share = () =>
    svg.current?.toDataURL(
      (base64: string) => {
        shareFile('my-code.png', base64.replace(/\s/g, ''), 'image/png', 'base64').catch(() =>
          showDialog('Could not share', 'Please try again.')
        )
      },
      { width: 1024, height: 1024 }
    )

  // Replace, so the new code does not leave a second copy of this page behind Create.
  const add = () =>
    codes.length < MAX_CODES
      ? router.replace('/create')
      : showDialog('No room for another code', `Remove one first. You can keep ${MAX_CODES}.`)

  const remove = () =>
    showDialog('Remove this code?', 'You can set it again from Create.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          if (!code) return
          removeCode(code)
          setFlipped(false)
          setSelected(undefined)
        },
      },
    ])

  return (
    <Box flex={1} backgroundColor="#FFFFFF" paddingTop={insets.top + 8} paddingBottom={insets.bottom + 16}>
      <StatusBar style="dark" />
      <Row justifyContent="space-between" paddingHorizontal={24}>
        <IconButton
          Icon={ArrowLeft}
          label="Back"
          color={INK}
          background={SOFT}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        />
        {code ? <IconButton Icon={Trash2} label="Remove this code" color={INK} background={SOFT} onPress={remove} /> : null}
      </Row>

      {code && shown ? (
        <>
          {codes.length > 1 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ flexGrow: 0, marginTop: 12 }}
              contentContainerStyle={{ paddingHorizontal: 24, gap: 8 }}
            >
              {codes.map((item, i) => {
                const { Icon, title } = describe(item)
                const active = i === index
                return (
                  <Tappable
                    key={item}
                    flexDirection="row"
                    alignItems="center"
                    gap={8}
                    height={40}
                    paddingHorizontal={14}
                    borderRadius={999}
                    backgroundColor={(active ? INK : SOFT) as any}
                    role="tab"
                    aria-selected={active}
                    onPress={() => {
                      Haptics.selectionAsync()
                      open(i, Math.sign(i - index))
                    }}
                  >
                    <Icon size={15} color={active ? '#FFFFFF' : INK} />
                    <Label fontSize={14} color={(active ? '#FFFFFF' : INK) as any} numberOfLines={1} maxWidth={140}>
                      {title}
                    </Label>
                  </Tappable>
                )
              })}
            </ScrollView>
          )}

          <Box flex={1} alignItems="center" justifyContent="center" gap={20}>
            <Animated.View
              key={code}
              entering={
                step > 0 ? FadeInRight.springify().damping(18) : step < 0 ? FadeInLeft.springify().damping(18) : undefined
              }
            >
              <FlipCard
                flipped={flipped}
                onFlip={flip}
                onHold={hold}
                onFlick={codes.length > 1 ? flick : undefined}
                front={<Front code={code} shown={shown} size={size} amount={amount} />}
                back={<Back code={code} revealed={revealed} onReveal={() => setRevealed((value) => !value)} />}
              />
            </Animated.View>
            <Muted color="#5C5F66" textAlign="center" paddingHorizontal={24}>
              Double tap to flip · hold to copy{codes.length > 1 ? ' · flick for the next' : ''}
            </Muted>
          </Box>

          <Animated.View entering={rise(2)} style={{ alignItems: 'center' }}>
            <Dock
              height={64}
              color={GLASS}
              captionsFrom={330}
              items={[
                {
                  label: 'Flip the card',
                  caption: 'Flip',
                  pad: 21,
                  onPress: flip,
                  children: <RefreshCw size={23} color="white" />,
                },
                ...(canAsk
                  ? [
                      {
                        label: 'Ask for an amount',
                        caption: 'Amount',
                        pad: 21,
                        onPress: () => setAsking(true),
                        children: <IndianRupee size={23} color="white" />,
                      },
                    ]
                  : []),
                { label: 'Add a code', caption: 'Add', pad: 21, onPress: add, children: <Plus size={23} color="white" /> },
                {
                  label: 'Share',
                  pad: 22,
                  background: '#FFFFFF',
                  onPress: share,
                  children: (
                    <Row gap={8}>
                      <Share2 size={22} color={INK} />
                      <Label color={INK}>Share</Label>
                    </Row>
                  ),
                },
              ]}
            />
          </Animated.View>
        </>
      ) : (
        <Box flex={1} alignItems="center" justifyContent="center" gap={20} paddingHorizontal={24}>
          <Title color={INK} textAlign="center">
            No code yet
          </Title>
          <Body color="#5C5F66" textAlign="center">
            Create your payment, Wi-Fi or contact code, then choose “Add to my codes”.
          </Body>
          <Button onPress={add}>Create my code</Button>
        </Box>
      )}

      {/* The card's code is see-through for the light effect, so sharing uses this solid copy, kept off screen. */}
      {shown ? (
        <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={OFFSCREEN}>
          <QRCode value={shown} size={320} quietZone={16} getRef={(ref) => (svg.current = ref)} />
        </View>
      ) : null}

      {asking && code ? (
        <AmountDialog
          value={amount}
          onClose={() => setAsking(false)}
          onSet={(value) => {
            setRequest({ code, value })
            setFlipped(false)
            setAsking(false)
          }}
        />
      ) : null}
    </Box>
  )
}
