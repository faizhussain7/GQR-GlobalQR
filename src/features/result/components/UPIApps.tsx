import * as Haptics from '../../../ui/haptics'
import * as Linking from 'expo-linking'
import { IndianRupee } from 'lucide-react-native'
import { useEffect, useState } from 'react'
import { Image } from 'react-native'
import Animated from 'react-native-reanimated'
import { rise } from '../../../ui/motion'
import { device, type UpiApp } from '../../../../modules/device'
import { Button, Card, Label, Muted, Row, Tappable, TypeTile } from '../../../ui/primitives'
import { showDialog } from '../../../ui/dialog'

const failed = () => showDialog('Cannot open this', 'The payment app could not be opened.')

export default function UPIApps({ url, onPay }: { url: string; onPay: () => void }) {
  const [apps, setApps] = useState<UpiApp[] | null>(null)

  useEffect(() => {
    const found = device?.getUpiApps() ?? Promise.resolve([])
    found.then(setApps, () => setApps([]))
  }, [])

  if (!apps) return null

  if (!apps.length) {
    return (
      <Button
        Icon={IndianRupee}
        onPress={() => {
          onPay()
          Linking.openURL(url).catch(failed)
        }}
      >
        Pay with UPI app
      </Button>
    )
  }

  return (
    <Animated.View entering={rise()}>
      <Card paddingHorizontal={12} gap={12}>
        <Label paddingHorizontal={8}>Pay with</Label>
        <Row flexWrap="wrap" rowGap={16}>
          {apps.map((app) => (
            <Tappable
              key={app.packageName}
              width="25%"
              alignItems="center"
              gap={8}
              role="button"
              aria-label={`Pay with ${app.name}`}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
                onPay()
                device?.payWith(url, app.packageName).catch(failed)
              }}
            >
              {app.icon ? (
                <Image source={{ uri: app.icon }} style={{ width: 52, height: 52 }} />
              ) : (
                <TypeTile Icon={IndianRupee} tint="#7BE495" size={52} />
              )}
              <Muted numberOfLines={1}>{app.name}</Muted>
            </Tappable>
          ))}
        </Row>
      </Card>
    </Animated.View>
  )
}
