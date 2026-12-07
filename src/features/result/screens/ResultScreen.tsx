import { useScanStore } from '../../../store/useScanStore'
import { YStack, XStack, Text, ScrollView } from 'tamagui'
import { Button } from '../../../components/ui/Button'
import { useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { ArrowLeft, Scan } from 'lucide-react-native'
import { MotiView } from 'moti'
import { useColorScheme } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import UPIResultCard from '../components/UPIResultCard'
import GenericResultCard from '../components/GenericResultCard'

export default function ResultScreen() {
  const router = useRouter()
  const { currentScan } = useScanStore()
  const colorScheme = useColorScheme()
  const isDark = colorScheme === 'dark'

  if (!currentScan) {
    return (
      <YStack
        flex={1}
        ai="center"
        jc="center"
        bg={isDark ? '$backgroundDark' : '$background'}
      >
        <Text color={isDark ? '$textSecondaryDark' : '$textSecondary'}>No scan data available</Text>
      </YStack>
    )
  }

  const handleScanAgain = () => {
    router.back()
  }

  return (
    <YStack flex={1} bg={isDark ? '$backgroundDark' : '$background'}> 
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <SafeAreaView style={{ flex: 1 }}>
        <YStack flex={1}>
          <MotiView
            from={{ opacity: 0, translateY: -18 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: 'timing', duration: 380 }}
          >
            <XStack
              px="$5"
              py="$4"
              ai="center"
              jc="space-between"
            >
              <Button
                onPress={() => router.back()}
                variant="ghost"
                size="sm"
                leftIcon={<ArrowLeft size={20} />}
              />

              <YStack ai="center" gap="$1">
                <Text fontSize="$5" fontWeight="600" color={isDark ? '$textPrimaryDark' : '$textPrimary'}> 
                  Scan Result
                </Text>
                <XStack
                  h={2}
                  w={40}
                  br="$10"
                  bg="$accentBlue"
                />
              </YStack>

              <Button variant="ghost" size="sm" leftIcon={<Scan size={20} opacity={0} />} />
            </XStack>
          </MotiView>

          <ScrollView
            contentContainerStyle={{ paddingBottom: 48 }}
            showsVerticalScrollIndicator={false}
          >
            {currentScan.type === 'UPI' ? (
              <UPIResultCard data={currentScan.data} rawUrl={currentScan.raw} />
            ) : (
              <GenericResultCard
                type={currentScan.type}
                data={currentScan.data}
                raw={currentScan.raw}
              />
            )}

            <MotiView
              from={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'timing', duration: 360, delay: 200 }}
            >
              <XStack px="$5" mt="$4">
                <Button
                  onPress={handleScanAgain}
                  variant="outline"
                  flex={1}
                  leftIcon={<Scan size={18} />}
                >
                  Scan Another Code
                </Button>
              </XStack>
            </MotiView>

            <MotiView
              from={{ opacity: 0, translateY: 28 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ type: 'timing', duration: 420, delay: 320 }}
            >
              <XStack px="$5" mt="$5">
                <YStack
                  bg={isDark ? '$surfaceDark' : '$surface'}
                  p="$4"
                  br="$4"
                  gap="$2"
                  flex={1}
                >
                  <Text fontSize="$3" fontWeight="600" color={isDark ? '$textPrimaryDark' : '$textPrimary'}> 
                    Smart tips
                  </Text>
                  <Text fontSize="$2" color={isDark ? '$textSecondaryDark' : '$textSecondary'}> 
                    Long press any field to copy exactly what you need. Share securely using encrypted apps for sensitive data.
                  </Text>
                </YStack>
              </XStack>
            </MotiView>
          </ScrollView>
        </YStack>
      </SafeAreaView>
    </YStack>
  )
}
