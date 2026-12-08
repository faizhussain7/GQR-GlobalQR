import * as Haptics from '../../../ui/haptics'
import * as Linking from 'expo-linking'
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  EllipsisVertical,
  ExternalLink,
  Eraser,
  EyeOff,
  Globe,
  House,
  Lock,
  LockOpen,
  Monitor,
  RotateCw,
  Search,
  Settings,
  Share2,
  Star,
  X,
  type LucideIcon,
} from 'lucide-react-native'
import { useCallback, useEffect, useRef, useState } from 'react'
import { BackHandler, ScrollView, Share, StyleSheet } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { WebView, type WebViewNavigation } from 'react-native-webview'
import { useBrowserStore, type Page } from '../../../store/useBrowserStore'
import { EASE_OUT, Pop, rise } from '../../../ui/motion'
import { Input } from '../../../ui/Input'
import { usePalette } from '../../../ui/palette'
import { Sheet } from '../../../ui/Sheet'
import { Box, IconButton, Label, Muted, Row, Screen, Tappable, Title, TypeTile } from '../../../ui/primitives'
import { copy } from '../../../ui/toast'
import { hostOf, isWebUrl, toUrl } from '../url'
import { showDialog } from '../../../ui/dialog'

const DESKTOP_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'

const EXTERNAL = /^(tel|mailto|sms|smsto|geo|upi|market):/i

function PageList({ title, pages, onOpen }: { title: string; pages: Page[]; onOpen: (url: string) => void }) {
  if (!pages.length) return null
  return (
    <Box gap={8}>
      <Muted role="heading">{title}</Muted>
      {pages.map((page, index) => (
        <Animated.View key={page.url} entering={rise(index)}>
          <Tappable
            flexDirection="row"
            alignItems="center"
            gap={12}
            padding={12}
            borderRadius={20}
            backgroundColor="surface"
            borderWidth={1}
            borderColor="line"
            role="link"
            onPress={() => onOpen(page.url)}
          >
            <TypeTile Icon={Globe} tint="#8FB8FF" size={40} />
            <Box flex={1}>
              <Label numberOfLines={1}>{page.title || hostOf(page.url)}</Label>
              <Muted numberOfLines={1}>{hostOf(page.url)}</Muted>
            </Box>
          </Tappable>
        </Animated.View>
      ))}
    </Box>
  )
}

function ProgressBar({ progress }: { progress: number }) {
  const palette = usePalette()
  const value = useSharedValue(0.06)
  useEffect(() => {
    value.set(withTiming(Math.max(progress, 0.06), { duration: 200, easing: EASE_OUT }))
  }, [progress, value])
  const style = useAnimatedStyle(() => ({ transform: [{ scaleX: value.get() }] }))
  return <Animated.View style={[styles.progress, { backgroundColor: palette.accent }, style]} />
}

function ToolButton({
  Icon,
  label,
  onPress,
  disabled,
  color,
}: {
  Icon: LucideIcon
  label: string
  onPress: () => void
  disabled?: boolean
  color?: string
}) {
  return (
    <Box opacity={disabled ? 0.35 : 1} pointerEvents={disabled ? 'none' : 'auto'}>
      <IconButton Icon={Icon} label={label} onPress={onPress} color={color} background="transparent" size={52} />
    </Box>
  )
}

export default function BrowserScreen() {
  const router = useRouter()
  const params = useLocalSearchParams<{ url?: string }>()
  const insets = useSafeAreaInsets()
  const palette = usePalette()
  const { settings, bookmarks, history, set, toggleBookmark, visit } = useBrowserStore()

  const initial = params.url && isWebUrl(params.url) ? params.url : null
  const web = useRef<WebView<object>>(null)
  const allowedInsecure = useRef(new Set<string>())
  const [target, setTarget] = useState<{ url: string | null; load: number }>({ url: initial, load: 0 })
  const [nav, setNav] = useState<{ url: string; title: string; back: boolean; forward: boolean; loading: boolean }>({
    url: initial ?? '',
    title: '',
    back: false,
    forward: false,
    loading: false,
  })
  const [progress, setProgress] = useState(0)
  const [typing, setTyping] = useState<string | null>(null)
  const [menu, setMenu] = useState(false)

  const onStart = !target.url
  const secure = nav.url.startsWith('https:')
  const bookmarked = bookmarks.some((b) => b.url === nav.url)

  const go = (url: string) => {
    setTyping(null)
    setProgress(0)
    setNav({ url, title: '', back: false, forward: false, loading: true })
    setTarget((t) => ({ url, load: t.url === url ? t.load + 1 : t.load }))
  }

  const home = () => {
    setTarget((t) => ({ url: null, load: t.load }))
    setNav({ url: '', title: '', back: false, forward: false, loading: false })
  }

  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        if (menu) {
          setMenu(false)
          return true
        }
        if (!nav.back || !target.url) return false
        web.current?.goBack()
        return true
      })
      return () => sub.remove()
    }, [menu, nav.back, target.url])
  )

  const onNavigate = (state: WebViewNavigation) => {
    setNav({
      url: state.url,
      title: state.title,
      back: state.canGoBack,
      forward: state.canGoForward,
      loading: state.loading,
    })
    if (!state.loading && isWebUrl(state.url)) visit({ url: state.url, title: state.title })
  }

  const allow = (url: string) => {
    if (url === 'about:blank') return true

    if (isWebUrl(url)) {
      const host = hostOf(url)
      if (!url.startsWith('http:') || !settings.blockInsecure || allowedInsecure.current.has(host)) return true
      showDialog('Connection is not secure', `${host} does not use HTTPS. Others could read what you send.`, [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Open anyway',
          style: 'destructive',
          onPress: () => {
            allowedInsecure.current.add(host)
            go(url)
          },
        },
      ])
      return false
    }

    if (EXTERNAL.test(url)) {
      showDialog('Open another app?', url.slice(0, 120), [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Open', onPress: () => Linking.openURL(url).catch(() => showDialog('No app can open this')) },
      ])
    }
    return false
  }

  const actions: { label: string; Icon: LucideIcon; run?: () => void; on?: boolean; needsPage?: boolean }[] = [
    { label: 'Share', Icon: Share2, needsPage: true, run: () => Share.share({ message: nav.url }) },
    { label: 'Copy link', Icon: Copy, needsPage: true, run: () => copy(nav.url, 'Link copied') },
    { label: 'Open in system browser', Icon: ExternalLink, needsPage: true, run: () => Linking.openURL(nav.url) },
    { label: 'Desktop site', Icon: Monitor, on: settings.desktopSite, run: () => set('desktopSite', !settings.desktopSite) },
    { label: 'Private mode', Icon: EyeOff, on: settings.privateMode, run: () => set('privateMode', !settings.privateMode) },
    { label: 'Clear cache', Icon: Eraser, needsPage: true },
    { label: 'Browser settings', Icon: Settings, run: () => router.push('/browser-settings') },
  ]

  return (
    <Screen paddingTop={insets.top}>
      <StatusBar style="auto" />

      <Row gap={8} paddingHorizontal={12} paddingVertical={8}>
        <IconButton Icon={X} label="Close browser" size={44} onPress={() => router.back()} />
        <Row flex={1} gap={8} height={44} paddingHorizontal={14} borderRadius={999} backgroundColor="raised">
          {onStart || typing !== null ? (
            <Search size={16} color={palette.muted} />
          ) : secure ? (
            <Lock size={16} color={palette.muted} />
          ) : (
            <LockOpen size={16} color={palette.danger} />
          )}
          <Input
            flex={1}
            minHeight={0}
            height={44}
            padding={0}
            paddingHorizontal={0}
            borderWidth={0}
            fontSize={15}
            backgroundColor="transparent"
            value={typing ?? (onStart ? '' : hostOf(nav.url))}
            placeholder="Search or type an address"
            onFocus={() => setTyping(onStart ? '' : nav.url)}
            onBlur={() => setTyping(null)}
            onChangeText={setTyping}
            onSubmitEditing={(e) => {
              const text = e.nativeEvent.text.trim()
              if (text) go(toUrl(text, settings.searchEngine))
            }}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="web-search"
            returnKeyType="go"
            selectTextOnFocus
            aria-label="Address bar"
          />
          {settings.privateMode && <EyeOff size={16} color={palette.muted} />}
        </Row>
        {!onStart && (
          <IconButton
            Icon={nav.loading ? X : RotateCw}
            label={nav.loading ? 'Stop loading' : 'Reload'}
            size={44}
            onPress={() => (nav.loading ? web.current?.stopLoading() : web.current?.reload())}
          />
        )}
      </Row>

      <Box height={3}>{nav.loading && <ProgressBar progress={progress} />}</Box>

      <Box flex={1}>
        {target.url ? (
          // The type argument is needed: without one the library's props resolve to never.
          <WebView<object>
            key={`${target.load}-${settings.javaScript}-${settings.desktopSite}-${settings.privateMode}`}
            ref={web}
            source={{ uri: target.url }}
            originWhitelist={['*']}
            onShouldStartLoadWithRequest={(request) => allow(request.url)}
            onNavigationStateChange={onNavigate}
            onLoadProgress={(e) => setProgress(e.nativeEvent.progress)}
            javaScriptEnabled={settings.javaScript}
            thirdPartyCookiesEnabled={settings.thirdPartyCookies}
            userAgent={settings.desktopSite ? DESKTOP_AGENT : undefined}
            contentMode={settings.desktopSite ? 'desktop' : 'mobile'}
            incognito={settings.privateMode}
            textZoom={settings.textZoom}
            allowFileAccess={false}
            allowsBackForwardNavigationGestures
            pullToRefreshEnabled
            style={{ backgroundColor: palette.background }}
          />
        ) : (
          <ScrollView contentContainerStyle={{ padding: 20, gap: 24 }} keyboardShouldPersistTaps="handled">
            <Box gap={4}>
              <Title>{settings.privateMode ? 'Private browsing' : 'Browse'}</Title>
              <Muted>
                {settings.privateMode
                  ? 'Pages you visit are not saved to history.'
                  : 'Type an address above, or pick up where you left off.'}
              </Muted>
            </Box>
            <PageList title="Bookmarks" pages={bookmarks} onOpen={go} />
            <PageList title="Recently visited" pages={history.slice(0, 10)} onOpen={go} />
          </ScrollView>
        )}
      </Box>

      <Row
        justifyContent="space-around"
        marginHorizontal={16}
        marginTop={8}
        marginBottom={insets.bottom + 8}
        paddingVertical={4}
        borderRadius={999}
        backgroundColor="surface"
        borderWidth={1}
        borderColor="line"
      >
        <ToolButton Icon={ChevronLeft} label="Back" disabled={onStart || !nav.back} onPress={() => web.current?.goBack()} />
        <ToolButton
          Icon={ChevronRight}
          label="Forward"
          disabled={onStart || !nav.forward}
          onPress={() => web.current?.goForward()}
        />
        <ToolButton Icon={House} label="Start page" disabled={onStart} onPress={home} />
        <Pop on={bookmarked}>
          <ToolButton
            Icon={Star}
            label={bookmarked ? 'Remove bookmark' : 'Add bookmark'}
            color={bookmarked ? '#FFB65C' : undefined}
            disabled={onStart}
            onPress={() => {
              Haptics.selectionAsync()
              toggleBookmark({ url: nav.url, title: nav.title })
            }}
          />
        </Pop>
        <ToolButton Icon={EllipsisVertical} label="More" onPress={() => setMenu(true)} />
      </Row>

      {menu && (
        <Sheet color={palette.surface} bottom={insets.bottom} onClose={() => setMenu(false)}>
          <Box>
            {actions
              .filter((a) => !(a.needsPage && onStart))
              .map((a) => (
                <Tappable
                  key={a.label}
                  flexDirection="row"
                  alignItems="center"
                  gap={14}
                  minHeight={52}
                  paddingHorizontal={12}
                  role="button"
                  onPress={() => {
                    setMenu(false)
                    // Clear cache has no `run`: it needs the web view, which must not be read while rendering.
                    if (a.run) a.run()
                    else web.current?.clearCache?.(true)
                  }}
                >
                  <a.Icon size={20} color={palette.color} />
                  <Label flex={1}>{a.label}</Label>
                  {a.on !== undefined && (
                    <Box paddingHorizontal={10} borderRadius={999} backgroundColor={a.on ? 'accent' : 'raised'}>
                      <Label fontSize={13} color={a.on ? 'onAccent' : 'muted'}>
                        {a.on ? 'On' : 'Off'}
                      </Label>
                    </Box>
                  )}
                </Tappable>
              ))}
          </Box>
        </Sheet>
      )}
    </Screen>
  )
}

const styles = StyleSheet.create({
  progress: { height: 3, borderRadius: 3, transformOrigin: 'left center' },
})
