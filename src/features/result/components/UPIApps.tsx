import * as Haptics from 'expo-haptics'
import { IndianRupee } from 'lucide-react-native'
import { Image, ScrollView } from 'react-native'
import { usePalette } from '../../../ui/palette'
import { Box, Card, Label, Muted, Tappable } from '../../../ui/primitives'
import { getCachedUPIApps, openUPIApp } from '../../../utils/upiHandler'

export default function UPIApps({ raw }: { raw: string }) {
  const palette = usePalette()

  return (
    <Card paddingHorizontal={0} gap={12}>
      <Label paddingHorizontal={20}>Pay with</Label>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16 }}>
        {getCachedUPIApps().map((app) => (
          <Tappable
            key={app.packageName}
            width={80}
            alignItems="center"
            gap={8}
            role="button"
            aria-label={`Pay with ${app.name}`}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
              openUPIApp(raw, app.name)
            }}
          >
            <Box width={56} height={56} borderRadius={18} backgroundColor="raised" alignItems="center" justifyContent="center" overflow="hidden">
              {app.icon ? (
                <Image source={{ uri: app.icon }} style={{ width: 56, height: 56 }} />
              ) : (
                <IndianRupee size={24} color={palette.color} />
              )}
            </Box>
            <Muted numberOfLines={1}>{app.name}</Muted>
          </Tappable>
        ))}
      </ScrollView>
    </Card>
  )
}
