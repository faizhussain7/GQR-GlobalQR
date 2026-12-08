import Constants from 'expo-constants'
import { useRouter } from 'expo-router'
import { Code, Github } from 'lucide-react-native'
import { Image } from 'react-native'
import Animated from 'react-native-reanimated'
import * as Haptics from './haptics'
import { rise } from './motion'
import { usePalette } from './palette'
import { PlayLogo } from './PlayLogo'
import { Box, Card, IconButton, Label, Muted, Row, Tappable } from './primitives'
import { useStoreIcon } from './useStoreIcon'

const STUDIO = 'MFH App Studio'
const GITHUB_URL = 'https://github.com/faizhussain7'
const SOURCE_URL = 'https://github.com/faizhussain7/GQR-GlobalQR'
const DEVELOPER_URL = 'https://play.google.com/store/apps/developer?id=MFH+App+Studio'

const APPS = [
  { id: 'com.mfhapps.memonexis', name: 'MemoNexis' },
  { id: 'com.mfhapps.trendingui', name: 'UITrends' },
]

// Links open in the app's own browser. Its menu can still hand a page to the system browser.
function useOpenLink() {
  const router = useRouter()
  return (url: string) => router.push({ pathname: '/browser', params: { url } })
}

function StoreApp({ id, name }: (typeof APPS)[number]) {
  const open = useOpenLink()
  const icon = useStoreIcon(id)
  return (
    <Tappable
      flex={1}
      flexDirection="row"
      alignItems="center"
      gap={10}
      padding={8}
      borderRadius={18}
      backgroundColor="raised"
      role="link"
      aria-label={`${name} on Google Play`}
      onPress={() => {
        Haptics.selectionAsync()
        open(`https://play.google.com/store/apps/details?id=${id}`)
      }}
    >
      {icon ? (
        <Image source={{ uri: icon }} style={{ width: 40, height: 40, borderRadius: 11 }} />
      ) : (
        <Box width={40} height={40} borderRadius={11} backgroundColor="surface" alignItems="center" justifyContent="center">
          <Label>{name[0]}</Label>
        </Box>
      )}
      <Box flex={1}>
        <Label fontSize={13} numberOfLines={1}>
          {name}
        </Label>
        <Row gap={4}>
          <PlayLogo size={11} />
          <Muted fontSize={11}>Get</Muted>
        </Row>
      </Box>
    </Tappable>
  )
}

export function AppInfo({ index = 0 }: { index?: number }) {
  const palette = usePalette()
  const open = useOpenLink()
  return (
    <Animated.View entering={rise(index)}>
      <Card padding={14} gap={14}>
        <Row gap={12}>
          <Image source={require('../../assets/logos/1-code-q/icon.png')} style={{ width: 44, height: 44, borderRadius: 12 }} />
          <Box flex={1}>
            <Label numberOfLines={1}>GlobalQR {Constants.expoConfig?.version}</Label>
            <Muted numberOfLines={1}>by {STUDIO}</Muted>
          </Box>
          <IconButton Icon={Github} label="GitHub profile" size={40} onPress={() => open(GITHUB_URL)} />
          <IconButton Icon={Code} label="Source code" size={40} onPress={() => open(SOURCE_URL)} />
        </Row>

        <Row gap={8}>
          {APPS.map((app) => (
            <StoreApp key={app.id} {...app} />
          ))}
        </Row>

        <Tappable
          flexDirection="row"
          alignItems="center"
          justifyContent="center"
          gap={8}
          height={44}
          borderRadius={999}
          borderWidth={1}
          borderColor={palette.line as any}
          role="link"
          onPress={() => {
            Haptics.selectionAsync()
            open(DEVELOPER_URL)
          }}
        >
          <PlayLogo />
          <Label fontSize={14}>More on Google Play</Label>
        </Tappable>
      </Card>
    </Animated.View>
  )
}
