import { useFocusEffect, useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { ArrowLeft, Maximize2, Palette, Plus, Share2, Trash2 } from 'lucide-react-native'
import { useCallback, useRef, useState } from 'react'
import { AppState, Keyboard, useWindowDimensions, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { device } from '../../../../modules/device'
import { MAX_CODES, usePrefsStore } from '../../../store/usePrefsStore'
import { Dock, GLASS } from '../../../ui/Dock'
import { showDialog } from '../../../ui/dialog'
import * as Haptics from '../../../ui/haptics'
import { rise } from '../../../ui/motion'
import { Body, Box, Button, IconButton, Label, Muted, Row, Title } from '../../../ui/primitives'
import { copy } from '../../../ui/toast'
import { shareFile } from '../../../utils/shareFile'
import { buildPayUrl } from '../../../utils/upi'
import { AmountChips } from '../AmountChips'
import { Aurora } from '../Aurora'
import { CodeDeck } from '../CodeDeck'
import { CodeRail } from '../CodeRail'
import { Back, describe, Front, INK, SOFT } from '../Faces'
import { FlipCard } from '../FlipCard'
import { Fit } from '../Fit'
import { Present } from '../Present'
import { AmountSheet, NameSheet, useKeyboardHeight } from '../Sheets'
import { QrArt } from '../QrArt'
import { StylePanel } from '../StylePanel'
import { themeOf } from '../themes'
import { useGyroTilt } from '../useGyroTilt'

const brighten = (on: boolean) => device?.setFullBrightness?.(on).catch(() => {})

const OFFSCREEN = { position: 'absolute', left: -2000, top: 0 } as const

export default function MyCodeScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const { width, height } = useWindowDimensions()
  const codes = usePrefsStore((s) => s.myCodes)
  const removeCode = usePrefsStore((s) => s.removeCode)
  const [selected, setSelected] = useState<string | undefined>(() => usePrefsStore.getState().lastCode)
  const setLastCode = usePrefsStore((s) => s.setLastCode)
  const [naming, setNaming] = useState(false)
  const [presenting, setPresenting] = useState(false)
  const [flipped, setFlipped] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [asking, setAsking] = useState(false)
  const [request, setRequest] = useState({ code: '', value: '' })
  const svg = useRef<any>(null)
  const [styling, setStyling] = useState(false)
  const codeStyles = usePrefsStore((s) => s.codeStyles)
  const setCodeStyle = usePrefsStore((s) => s.setCodeStyle)
  const gyro = useGyroTilt()
  const keyboard = useKeyboardHeight()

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
  const canAsk = info?.type === 'UPI' && !info.data.am
  const size = Math.max(160, Math.min(width - 104, height - 560, 300))
  const editing = asking || naming || styling
  const theme = themeOf(code ? codeStyles[code]?.theme : undefined)
  const shape = (code && codeStyles[code]?.shape) || 'liquid'

  const open = (next: number) => {
    if (next === index) return
    Haptics.selectionAsync()
    setSelected(codes[next])
    setLastCode(codes[next])
    setFlipped(false)
    setRevealed(false)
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

  const titles = codes.map((item) => describe(item).title)
  const names = codes.map((item, i) => {
    const own = codeStyles[item]?.name
    if (own) return own
    const twin = titles.indexOf(titles[i]) !== titles.lastIndexOf(titles[i])
    return (twin && describe(item).detail) || titles[i]
  })

  const ask = (value: string) => {
    if (!code) return
    setRequest({ code, value })
    setFlipped(false)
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
    <Box flex={1} backgroundColor="#FFFFFF" paddingTop={insets.top + 8} paddingBottom={insets.bottom + (keyboard ? keyboard + 8 : 12)}>
      <StatusBar style="dark" />
      <Aurora theme={theme} tilt={gyro} />
      <Row justifyContent="space-between" paddingHorizontal={24}>
        <IconButton
          Icon={ArrowLeft}
          label="Back"
          color={INK}
          background={SOFT}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        />
        {code ? (
            <IconButton Icon={Trash2} label="Remove this code" color={INK} background={SOFT} onPress={remove} />
        ) : null}
      </Row>

      {code && shown ? (
        <>
          <Fit>
            <CodeDeck
              codes={codes}
              index={index}
              width={size + 58}
              onSelect={open}
              render={(item, i, deck) => {
                const active = i === index
                const look = codeStyles[item]
                const painted = themeOf(look?.theme)
                const sum = request.code === item ? request.value : ''
                return (
                  <FlipCard
                    active={active}
                    deck={deck}
                    gyro={gyro}
                    glowColor={painted.glow}
                    hazeColor={painted.haze}
                    flipped={active && flipped}
                    onFlip={flip}
                    onHold={hold}
                    front={
                      <Front
                        code={item}
                        shown={sum ? buildPayUrl(item, sum) : item}
                        size={size}
                        amount={sum}
                        theme={painted}
                        shape={look?.shape ?? 'liquid'}
                        tagged={active}
                        name={look?.name}
                      />
                    }
                    back={<Back code={item} revealed={active && revealed} onReveal={() => setRevealed((value) => !value)} />}
                  />
                )
              }}
            />
            {codes.length > 1 && !editing && (
              <CodeRail
                codes={codes}
                names={names}
                index={index}
                onSelect={(next) => {
                  if (next !== index) return open(next)
                  setFlipped(false)
                  setNaming(true)
                }}
              />
            )}
            {canAsk && !editing && (
              <AmountChips value={amount} color={theme.from} onPick={ask}
                onOther={() => {
                  setFlipped(false)
                  setAsking(true)
                }}
              />
            )}
            {!editing && (
              <Muted color="#5C5F66" textAlign="center" paddingHorizontal={24}>
              {codes.length > 1 ? 'Swipe to switch · tap the name to rename · ' : ''}Double tap to flip
            </Muted>
            )}
          </Fit>

          {asking ? (
            <AmountSheet key={code} value={amount} onChange={ask} onClose={() => setAsking(false)} />
          ) : naming ? (
            <NameSheet
              key={code}
              value={codeStyles[code]?.name ?? ''}
              onClose={() => setNaming(false)}
              onSave={(name) => {
                Keyboard.dismiss()
                setCodeStyle(code, { name })
                setNaming(false)
              }}
            />
          ) : styling ? (
            <StylePanel
              theme={theme}
              shape={shape}
              onTheme={(id) => setCodeStyle(code, { theme: id })}
              onShape={(next) => setCodeStyle(code, { shape: next })}
              onRename={() => {
                setStyling(false)
                setNaming(true)
              }}
              onClose={() => setStyling(false)}
            />
          ) : (
          <Animated.View entering={rise(2)} style={{ alignItems: 'center' }}>
            <Dock
              height={64}
              color={GLASS}
              captionsFrom={330}
              items={[
                {
                  label: 'Change colours and shape',
                  caption: 'Style',
                  pad: 21,
                  onPress: () => {
                    setFlipped(false)
                    setStyling(true)
                  },
                  children: <Palette size={23} color="white" />,
                },
                {
                  label: 'Show full screen',
                  caption: 'Present',
                  pad: 21,
                  onPress: () => setPresenting(true),
                  children: <Maximize2 size={22} color="white" />,
                },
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
          )}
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

      {shown ? (
        <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={OFFSCREEN}>
          <QrArt value={shown} size={320} theme={theme} shape={shape} plate getRef={(ref) => (svg.current = ref)} />
        </View>
      ) : null}

      {presenting && code && shown ? (
        <Present
          value={shown}
          title={codeStyles[code]?.name || info?.title || ''}
          detail={info?.detail || info?.label || ''}
          amount={amount}
          theme={theme}
          shape={shape}
          onClose={() => setPresenting(false)}
        />
      ) : null}

    </Box>
  )
}
