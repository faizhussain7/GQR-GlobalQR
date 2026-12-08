import { StatusBar } from 'expo-status-bar'
import { useEffect, useState, useSyncExternalStore, type ComponentType } from 'react'
import { BackHandler, Image, StyleSheet, useWindowDimensions, View } from 'react-native'
import { useCameraPermission } from 'react-native-vision-camera'
import Animated, {
  Extrapolation,
  FadeIn,
  FadeOut,
  interpolate,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { scheduleOnRN } from 'react-native-worklets'
import { usePrefsStore } from '../../store/usePrefsStore'
import * as Haptics from '../../ui/haptics'
import { rise } from '../../ui/motion'
import { palettes } from '../../ui/palette'
import { Body, Box, Button, Label, Row, Tappable, Title } from '../../ui/primitives'
import { ActionsScene, CodesScene, STAGE, VerdictScene } from './scenes'

const dark = palettes.dark

const PAGES: { title: string; text: string; note?: string; Scene: ComponentType<{ active: boolean }> }[] = [
  {
    title: 'Every QR and barcode you meet',
    text: 'Ten formats, from payment QR codes to product barcodes. Use the camera or a photo.',
    Scene: CodesScene,
  },
  {
    title: 'The right action, instantly',
    text: 'Pay, open, join Wi-Fi, save a contact and more. GlobalQR knows what each code holds.',
    Scene: ActionsScene,
  },
  {
    title: 'Checked before you act',
    text: 'A plain verdict on every scan. Codes are read on your phone.',
    note: 'Green means no warning signs were found, not a guarantee.',
    Scene: VerdictScene,
  },
]

function Page({
  index,
  active,
  scrollX,
  width,
  scale,
}: {
  index: number
  active: boolean
  scrollX: SharedValue<number>
  width: number
  scale: number
}) {
  const { title, text, note, Scene } = PAGES[index]
  const away = [(index - 1) * width, index * width, (index + 1) * width]

  const art = useAnimatedStyle(() => ({
    opacity: interpolate(scrollX.get(), away, [0, 1, 0], Extrapolation.CLAMP),
    transform: [
      { translateX: interpolate(scrollX.get(), away, [-width * 0.25, 0, width * 0.25], Extrapolation.CLAMP) },
      { scale: scale * interpolate(scrollX.get(), away, [0.7, 1, 0.7], Extrapolation.CLAMP) },
    ],
  }))
  const copy = useAnimatedStyle(() => ({
    opacity: interpolate(scrollX.get(), away, [0, 1, 0], Extrapolation.CLAMP),
    transform: [{ translateX: interpolate(scrollX.get(), away, [width * 0.35, 0, -width * 0.35], Extrapolation.CLAMP) }],
  }))

  return (
    <View style={{ width }}>
      <View style={styles.art}>
        <Animated.View style={art}>
          <Scene active={active} />
        </Animated.View>
      </View>
      <Animated.View style={[styles.copy, copy]}>
        <Title color="white" fontSize={32} textAlign="center" role="heading">
          {title}
        </Title>
        <Body color={dark.muted as any} fontSize={16} textAlign="center">
          {text}
        </Body>
        {note ? (
          <Body color={dark.muted as any} fontSize={12} textAlign="center" opacity={0.8}>
            {note}
          </Body>
        ) : null}
      </Animated.View>
    </View>
  )
}

function Step({ index, scrollX, width }: { index: number; scrollX: SharedValue<number>; width: number }) {
  const fill = useAnimatedStyle(() => {
    const done = Math.max(0, Math.min(1, scrollX.get() / width - index + 1))
    return { transform: [{ scaleX: done }] }
  })
  return (
    <View style={styles.step}>
      <Animated.View style={[styles.stepFill, fill]} />
    </View>
  )
}

function Tour({ onDone }: { onDone: () => void }) {
  const insets = useSafeAreaInsets()
  const { width, height } = useWindowDimensions()
  const [page, setPage] = useState(0)
  const { hasPermission, requestPermission } = useCameraPermission()
  const scrollX = useSharedValue(0)
  const scroller = useAnimatedRef<Animated.ScrollView>()
  const last = page === PAGES.length - 1
  const scale = Math.min(1.1, (width - 32) / STAGE.width, (height * 0.45) / STAGE.height)

  const onScroll = useAnimatedScrollHandler((event) => {
    scrollX.set(event.contentOffset.x)
  })

  useAnimatedReaction(
    () => Math.round(scrollX.get() / width),
    (next, previous) => {
      if (previous !== null && next !== previous) {
        scheduleOnRN(setPage, next)
        scheduleOnRN(Haptics.selectionAsync)
      }
    }
  )

  const show = (index: number) => scroller.current?.scrollTo({ x: index * width, animated: true })

  const next = () => {
    if (!last) show(page + 1)
    else if (hasPermission) onDone()
    else requestPermission().then(onDone, onDone)
  }

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (page > 0) scroller.current?.scrollTo({ x: (page - 1) * width, animated: true })
      else onDone()
      return true
    })
    return () => subscription.remove()
  }, [page, width, onDone, scroller])

  return (
    <Animated.View entering={FadeIn.duration(220)} exiting={FadeOut.duration(260)} style={styles.screen}>
      <StatusBar style="light" />
      <Box gap={12} paddingHorizontal={20} marginTop={insets.top + 12}>
        <Row gap={6}>
          {PAGES.map((item, index) => (
            <Step key={item.title} index={index} scrollX={scrollX} width={width} />
          ))}
        </Row>
        <Row height={44} justifyContent="space-between">
          <Row gap={10}>
            <Image source={require('../../../assets/logos/1-code-q/icon.png')} style={styles.logo} />
            <Label color="white">GlobalQR</Label>
          </Row>
          {!last && (
            <Tappable
              height={40}
              paddingHorizontal={14}
              borderRadius={999}
              justifyContent="center"
              role="button"
              onPress={onDone}
            >
              <Label color={dark.muted as any}>Skip</Label>
            </Tappable>
          )}
        </Row>
      </Box>

      <Animated.ScrollView
        ref={scroller}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        {PAGES.map((item, index) => (
          <Page key={item.title} index={index} active={page === index} scrollX={scrollX} width={width} scale={scale} />
        ))}
      </Animated.ScrollView>

      <Animated.View entering={rise(2)}>
        <Box gap={4} paddingHorizontal={24} paddingBottom={insets.bottom + 12}>
          <Button onPress={next}>{!last ? 'Next' : hasPermission ? 'Start scanning' : 'Allow camera and scan'}</Button>
          <Box height={40} alignItems="center" justifyContent="center">
            {last && !hasPermission ? (
              <Tappable height={36} paddingHorizontal={16} justifyContent="center" role="button" onPress={onDone}>
                <Label color={dark.muted as any} fontSize={14}>
                  Not now
                </Label>
              </Tappable>
            ) : null}
          </Box>
        </Box>
      </Animated.View>
    </Animated.View>
  )
}

export default function Intro() {
  const seen = usePrefsStore((s) => s.seenIntro)
  const dismiss = usePrefsStore((s) => s.dismissIntro)
  const hydrated = useSyncExternalStore(
    (notify) => usePrefsStore.persist.onFinishHydration(notify),
    () => usePrefsStore.persist.hasHydrated()
  )

  if (!hydrated || seen) return null
  return <Tour onDone={dismiss} />
}

const styles = StyleSheet.create({
  screen: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: dark.background },
  art: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  copy: { minHeight: 160, gap: 10, paddingHorizontal: 28 },
  logo: { width: 32, height: 32, borderRadius: 9 },
  step: { flex: 1, height: 4, borderRadius: 2, overflow: 'hidden', backgroundColor: dark.line },
  stepFill: { flex: 1, backgroundColor: dark.accent, transformOrigin: 'left center' },
})
