import { useScanStore } from '../../../store/useScanStore'
import { YStack, XStack, Text, ScrollView } from 'tamagui'
import { Button } from '../../../components/ui/Button'
import { useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { ArrowLeft, History, Trash2, Eye, Copy } from 'lucide-react-native'
import { MotiView } from 'moti'
import { useColorScheme } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useState } from 'react'
import * as Haptics from 'expo-haptics'
import * as Clipboard from 'expo-clipboard'

const QR_TYPE_COLORS: Record<string, string> = {
  UPI: '$accentGreen',
  URL: '$accentBlue',
  WIFI: '$accentOrange',
  VCARD: '$accentPink',
  EMAIL: '$accentRed',
  PHONE: '$accentCyan',
  TEXT: '$gray8',
}

const QR_TYPE_TITLES: Record<string, string> = {
  UPI: 'UPI Payment',
  URL: 'Website Link',
  WIFI: 'Wi-Fi Network',
  VCARD: 'Contact Card',
  EMAIL: 'Email',
  PHONE: 'Phone',
  TEXT: 'Text',
}

export default function HistoryScreen() {
  const router = useRouter()
  const { scanHistory, clearHistory, removeFromHistory } = useScanStore()
  const colorScheme = useColorScheme()
  const isDark = colorScheme === 'dark'
  const [confirmClear, setConfirmClear] = useState(false)

  const handleView = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    router.push('/result')
  }

  const handleDelete = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    removeFromHistory(id)
  }

  const handleClearAll = () => {
    if (confirmClear) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      clearHistory()
      setConfirmClear(false)
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
      setConfirmClear(true)
    }
  }

  const handleCopy = (text: string) => {
    Clipboard.setStringAsync(text)
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
  }

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    
    if (days === 0) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    } else if (days === 1) {
      return 'Yesterday'
    } else if (days < 7) {
      return `${days} days ago`
    } else {
      return date.toLocaleDateString()
    }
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
                  Scan History
                </Text>
                <Text fontSize="$2" color={isDark ? '$textSecondaryDark' : '$textSecondary'}> 
                  {scanHistory.length} scans
                </Text>
              </YStack>

              {scanHistory.length > 0 && (
                <Button
                  onPress={handleClearAll}
                  variant="ghost"
                  size="sm"
                  leftIcon={<Trash2 size={20} color="$accentRed" />}
                />
              )}
            </XStack>
          </MotiView>

          {scanHistory.length === 0 ? (
            <YStack flex={1} ai="center" jc="center" px="$5">
              <MotiView
                from={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'timing', duration: 400 }}
              >
                <YStack ai="center" gap="$4">
                  <YStack
                    w={64}
                    h={64}
                    br="$10"
                    ai="center"
                    jc="center"
                    bg={isDark ? '$primary2' : '$primary1'}
                  >
                    <History size={32} color={isDark ? '$textSecondaryDark' : '$textSecondary'} />
                  </YStack>
                  <Text fontSize="$4" fontWeight="600" color={isDark ? '$textPrimaryDark' : '$textPrimary'}> 
                    No scans yet
                  </Text>
                  <Text fontSize="$3" color={isDark ? '$textSecondaryDark' : '$textSecondary'} textAlign="center"> 
                    Your scanned QR codes will appear here
                  </Text>
                  <Button
                    onPress={() => router.push('/')}
                    variant="outline"
                    leftIcon={<Eye size={16} />}
                  >
                    Scan Now
                  </Button>
                </YStack>
              </MotiView>
            </YStack>
          ) : (
            <>
              {confirmClear && (
                <MotiView
                  from={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  transition={{ type: 'timing', duration: 200 }}
                >
                  <XStack
                    bg={isDark ? '$surfaceDark' : '$surface'}
                    p="$3"
                    mx="$5"
                    my="$2"
                    br="$3"
                    ai="center"
                    jc="space-between"
                  >
                    <Text color={isDark ? '$textPrimaryDark' : '$textPrimary'}> 
                      Clear all history?
                    </Text>
                    <XStack gap="$2">
                      <Button
                        onPress={() => setConfirmClear(false)}
                        variant="ghost"
                        size="sm"
                      >
                        Cancel
                      </Button>
                      <Button
                        onPress={handleClearAll}
                        variant="outline"
                        size="sm"
                      >
                        Clear All
                      </Button>
                    </XStack>
                  </XStack>
                </MotiView>
              )}

              <ScrollView
                contentContainerStyle={{ paddingBottom: 48 }}
                showsVerticalScrollIndicator={false}
              >
                <YStack px="$5" gap="$3">
                  {scanHistory.map((item, _index) => (
                    <MotiView
                      key={item.id}
                      from={{ opacity: 0, translateY: 20 }}
                      animate={{ opacity: 1, translateY: 0 }}
                      transition={{ type: 'timing', duration: 300 }}
                    >
                      <YStack
                        bg={isDark ? '$surfaceDark' : '$surface'}
                        p="$4"
                        br="$4"
                        gap="$3"
                      >
                        <XStack ai="center" jc="space-between">
                          <XStack ai="center" gap="$3" flex={1}>
                            <YStack
                              w={40}
                              h={40}
                              br="$8"
                              ai="center"
                              jc="center"
                              bg={QR_TYPE_COLORS[item.type] || '$gray2'}
                            >
                              <Text color="white" fontWeight="700">
                                {item.type}
                              </Text>
                            </YStack>
                            <YStack gap="$1" flex={1}>
                              <Text fontSize="$4" fontWeight="600" color={isDark ? '$textPrimaryDark' : '$textPrimary'}> 
                                {QR_TYPE_TITLES[item.type] || item.type}
                              </Text>
                              <Text fontSize="$2" color={isDark ? '$textSecondaryDark' : '$textSecondary'} numberOfLines={1}> 
                                {formatDate(item.timestamp)}
                              </Text>
                            </YStack>
                          </XStack>
                          <XStack gap="$2">
                            <Button
                              onPress={() => handleView()}
                              variant="ghost"
                              size="sm"
                              leftIcon={<Eye size={16} />}
                            />
                            <Button
                              onPress={() => handleCopy(item.raw)}
                              variant="ghost"
                              size="sm"
                              leftIcon={<Copy size={16} />}
                            />
                            <Button
                              onPress={() => handleDelete(item.id)}
                              variant="ghost"
                              size="sm"
                              leftIcon={<Trash2 size={16} color="$accentRed" />}
                            />
                          </XStack>
                        </XStack>

                        <Text fontSize="$2" color={isDark ? '$textSecondaryDark' : '$textSecondary'} numberOfLines={1}> 
                          {item.raw.length > 50 ? `${item.raw.substring(0, 50)}...` : item.raw}
                        </Text>
                      </YStack>
                    </MotiView>
                  ))}
                </YStack>
              </ScrollView>
            </>
          )}
        </YStack>
      </SafeAreaView>
    </YStack>
  )
}
