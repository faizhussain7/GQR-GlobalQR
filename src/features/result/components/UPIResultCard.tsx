import {
  fetchUPIApps,
  formatAmount,
  getCachedUPIApps,
  openUPIApp,
  type UPIApp,
} from '../../../utils/upiHandler'
import { YStack, XStack, Text, ScrollView, Image } from 'tamagui'
import { useFocusEffect } from '@react-navigation/native'
import * as Haptics from 'expo-haptics'
import { CreditCard, Copy } from 'lucide-react-native'
import { MotiView } from 'moti'
import { useCallback, useState } from 'react'
import { useColorScheme } from 'react-native'
import * as Clipboard from 'expo-clipboard'
import { Button } from '../../../components/ui/Button'

interface UPIResultCardProps {
  data: {
    pa: string
    pn: string
    am?: string
    tn?: string
    cu?: string
    mc?: string
    tr?: string
  }
  rawUrl: string
}

export default function UPIResultCard({ data, rawUrl }: UPIResultCardProps) {
  const colorScheme = useColorScheme()
  const isDark = colorScheme === 'dark'
  const [apps, setApps] = useState<UPIApp[]>(() => getCachedUPIApps())
  const [loadingApps, setLoadingApps] = useState(false)
  const [appsError, setAppsError] = useState<string | null>(null)

  const refreshApps = useCallback(() => {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : undefined

    setLoadingApps(true)
    setAppsError(null)

    fetchUPIApps({
      forceRefresh: true,
      signal: controller?.signal,
    })
      .then((list) => {
        const nextApps = list.length ? list : getCachedUPIApps()
        setApps(nextApps)
      })
      .catch((error: unknown) => {
        if ((error as Error)?.name === 'AbortError') return
        const fallbackApps = getCachedUPIApps()
        setAppsError('Live UPI app list unavailable. Showing cached apps.')
        setApps(fallbackApps)
      })
      .finally(() => {
        setLoadingApps(false)
      })

    return () => controller?.abort()
  }, [])

  useFocusEffect(
    useCallback(() => {
      const abort = refreshApps()
      return () => abort?.()
    }, [refreshApps, rawUrl])
  )

  const handleCopy = (text: string) => {
    Clipboard.setStringAsync(text)
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
  }

  const handleOpenApp = (app: UPIApp) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    openUPIApp(rawUrl, app.name)
  }

  const getAmount = () => {
    if (data.am) {
      return formatAmount(parseFloat(data.am) * 100)
    }
    return 'Amount not specified'
  }

  return (
    <MotiView
      from={{ opacity: 0, translateY: 20 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: 'timing', duration: 400 }}
    >
      <YStack px="$5" gap="$4">
        <YStack
          bg={isDark ? '$surfaceDark' : '$surface'}
          p="$4"
          br="$4"
          gap="$3"
        >
          <XStack ai="center" gap="$3">
            <YStack
              w={48}
              h={48}
              br="$10"
              ai="center"
              jc="center"
              bg={isDark ? '$primary2' : '$primary1'}
            >
              <CreditCard size={24} color="$accentBlue" />
            </YStack>
            <YStack gap="$1" flex={1}>
              <Text fontSize="$5" fontWeight="700" color={isDark ? '$textPrimaryDark' : '$textPrimary'}> 
                UPI Payment
              </Text>
              <Text fontSize="$3" color={isDark ? '$textSecondaryDark' : '$textSecondary'}> 
                {data.pn || 'Unknown Merchant'}
              </Text>
            </YStack>
          </XStack>

          <YStack gap="$1">
            <Text fontSize="$2" color={isDark ? '$textSecondaryDark' : '$textSecondary'}> 
              Amount
            </Text>
            <Text fontSize="$7" fontWeight="700" color="$accentGreen"> 
              {getAmount()}
            </Text>
          </YStack>

          <YStack gap="$2">
            <XStack ai="center" gap="$2">
              <Text fontSize="$2" color={isDark ? '$textSecondaryDark' : '$textSecondary'}> 
                VPA:
              </Text>
              <Text fontSize="$3" fontWeight="600" color={isDark ? '$textPrimaryDark' : '$textPrimary'} flex={1}> 
                {data.pa}
              </Text>
              <Button
                variant="ghost"
                size="sm"
                onPress={() => handleCopy(data.pa)}
                leftIcon={<Copy size={16} />}
              />
            </XStack>

            {data.tn && (
              <XStack ai="center" gap="$2">
                <Text fontSize="$2" color={isDark ? '$textSecondaryDark' : '$textSecondary'}> 
                  Transaction Note:
                </Text>
                <Text fontSize="$3" fontWeight="600" color={isDark ? '$textPrimaryDark' : '$textPrimary'} flex={1}> 
                  {data.tn}
                </Text>
                <Button
                  variant="ghost"
                  size="sm"
                  onPress={() => data.tn && handleCopy(data.tn)}
                  leftIcon={<Copy size={16} />}
                />
              </XStack>
            )}
          </YStack>
        </YStack>

        <YStack gap="$2">
          <Text fontSize="$3" fontWeight="600" color={isDark ? '$textPrimaryDark' : '$textPrimary'}> 
            Open with UPI App
          </Text>
          
          {loadingApps ? (
            <YStack ai="center" jc="center" p="$4">
              <Text color={isDark ? '$textSecondaryDark' : '$textSecondary'}>Loading apps...</Text>
            </YStack>
          ) : appsError ? (
            <YStack ai="center" jc="center" p="$4">
              <Text color="$accentRed">{appsError}</Text>
            </YStack>
          ) : apps.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <XStack gap="$3" px="$1">
                {apps.map((app) => (
                  <Button
                    key={app.packageName}
                    onPress={() => handleOpenApp(app)}
                    variant="outline"
                    size="sm"
                    leftIcon={app.icon ? <Image source={{ uri: app.icon }} w={24} h={24} br="$2" /> : undefined}
                  >
                    <Text fontSize="$2">{app.name}</Text>
                  </Button>
                ))}
              </XStack>
            </ScrollView>
          ) : (
            <YStack ai="center" jc="center" p="$4">
              <Text color={isDark ? '$textSecondaryDark' : '$textSecondary'}>No UPI apps found</Text>
            </YStack>
          )}
        </YStack>

        <YStack
          bg={isDark ? '$surfaceDark' : '$surface'}
          p="$3"
          br="$3"
          gap="$2"
        >
          <Text fontSize="$2" color={isDark ? '$textSecondaryDark' : '$textSecondary'}> 
            Raw URL
          </Text>
          <XStack ai="center" gap="$2">
            <Text fontSize="$2" color={isDark ? '$textPrimaryDark' : '$textPrimary'} flex={1} numberOfLines={1}> 
              {rawUrl}
            </Text>
            <Button
              variant="ghost"
              size="sm"
              onPress={() => handleCopy(rawUrl)}
              leftIcon={<Copy size={16} />}
            />
          </XStack>
        </YStack>
      </YStack>
    </MotiView>
  )
}
