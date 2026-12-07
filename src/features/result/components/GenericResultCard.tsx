import { YStack, XStack, Text } from 'tamagui'
import { Button } from '../../../components/ui/Button'
import * as Haptics from 'expo-haptics'
import { Copy, Link, Wifi, User, Mail, Phone, MessageSquare, FileText } from 'lucide-react-native'
import { MotiView } from 'moti'
import { useColorScheme } from 'react-native'
import * as Clipboard from 'expo-clipboard'
import * as Linking from 'expo-linking'

interface GenericResultCardProps {
  type: string
  data: Record<string, string | undefined>
  raw: string
}

const getIcon = (type: string, size = 24) => {
  switch (type) {
    case 'URL':
      return <Link size={size} />
    case 'WIFI':
      return <Wifi size={size} />
    case 'VCARD':
      return <User size={size} />
    case 'EMAIL':
      return <Mail size={size} />
    case 'PHONE':
      return <Phone size={size} />
    case 'SMS':
      return <MessageSquare size={size} />
    default:
      return <FileText size={size} />
  }
}

const getColor = (type: string) => {
  switch (type) {
    case 'URL':
      return '$accentBlue'
    case 'WIFI':
      return '$accentOrange'
    case 'VCARD':
      return '$accentPink'
    case 'EMAIL':
      return '$accentRed'
    case 'PHONE':
      return '$accentCyan'
    case 'SMS':
      return '$accentGreen'
    default:
      return '$gray8'
  }
}

const getTitle = (type: string) => {
  switch (type) {
    case 'URL':
      return 'Website Link'
    case 'WIFI':
      return 'Wi-Fi Network'
    case 'VCARD':
      return 'Contact Card'
    case 'EMAIL':
      return 'Email Address'
    case 'PHONE':
      return 'Phone Number'
    case 'SMS':
      return 'Text Message'
    default:
      return type || 'QR Code'
  }
}

export default function GenericResultCard({ type, data, raw }: GenericResultCardProps) {
  const colorScheme = useColorScheme()
  const isDark = colorScheme === 'dark'
  const color = getColor(type)

  const handleCopy = (text: string) => {
    Clipboard.setStringAsync(text)
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
  }

  const handleOpen = (url: string) => {
    Linking.openURL(url).catch(() => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
    })
  }

  const renderField = (label: string, value: string | undefined, index: number) => {
    if (!value) return null
    return (
      <MotiView
        key={index}
        from={{ opacity: 0, translateX: -20 }}
        animate={{ opacity: 1, translateX: 0 }}
        transition={{ type: 'timing', duration: 300, delay: index * 100 }}
      >
        <XStack
          bg={isDark ? '$surfaceDark' : '$surface'}
          p="$3"
          br="$3"
          gap="$3"
          mb="$2"
        >
          <Text
            fontSize="$3"
            fontWeight="600"
            color={isDark ? '$textSecondaryDark' : '$textSecondary'}
            w={120}
          >
            {label}
          </Text>
          <Text
            fontSize="$3"
            color={isDark ? '$textPrimaryDark' : '$textPrimary'}
            flex={1}
            numberOfLines={1}
          >
            {value}
          </Text>
          <Button
            variant="ghost"
            size="sm"
            onPress={() => handleCopy(value)}
            leftIcon={<Copy size={16} />}
          />
        </XStack>
      </MotiView>
    )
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
              bg={color}
            >
              {getIcon(type, 24)}
            </YStack>
            <YStack gap="$1" flex={1}>
              <Text fontSize="$5" fontWeight="700" color={isDark ? '$textPrimaryDark' : '$textPrimary'}> 
                {getTitle(type)}
              </Text>
              <Text fontSize="$3" color={isDark ? '$textSecondaryDark' : '$textSecondary'}> 
                {Object.values(data).filter(Boolean).length} fields detected
              </Text>
            </YStack>
          </XStack>
        </YStack>

        <YStack gap="$2">
          {type === 'URL' && data.url && (
            <>
              {renderField('URL', data.url, 0)}
              <Button
                onPress={() => data.url && handleOpen(data.url)}
                variant="outline"
                leftIcon={<Link size={16} />}
              >
                Open Link
              </Button>
            </>
          )}

          {type === 'WIFI' && (
            <>
              {data.ssid && renderField('Network Name (SSID)', data.ssid, 0)}
              {data.password && renderField('Password', data.password, 1)}
              {data.encryption && renderField('Security', data.encryption, 2)}
            </>
          )}

          {type === 'VCARD' && (
            <>
              {data.name && renderField('Name', data.name, 0)}
              {data.phone && renderField('Phone', data.phone, 1)}
              {data.email && renderField('Email', data.email, 2)}
              {data.org && renderField('Organization', data.org, 3)}
              {data.title && renderField('Title', data.title, 4)}
              {data.address && renderField('Address', data.address, 5)}
            </>
          )}

          {type === 'EMAIL' && (
            <>
              {data.to && renderField('To', data.to, 0)}
              {data.subject && renderField('Subject', data.subject, 1)}
              {data.body && renderField('Body', data.body, 2)}
              {data.to && (
                <Button
                  onPress={() => handleOpen(`mailto:${data.to}${data.subject ? `?subject=${encodeURIComponent(data.subject)}` : ''}${data.body ? `&body=${encodeURIComponent(data.body)}` : ''}`)}
                  variant="outline"
                  leftIcon={<Mail size={16} />}
                >
                  Open Email
                </Button>
              )}
            </>
          )}

          {type === 'PHONE' && (
            <>
              {data.number && renderField('Phone Number', data.number, 0)}
              {data.number && (
                <Button
                  onPress={() => handleOpen(`tel:${data.number}`)}
                  variant="outline"
                  leftIcon={<Phone size={16} />}
                >
                  Call Now
                </Button>
              )}
            </>
          )}

          {type === 'SMS' && (
            <>
              {data.to && renderField('To', data.to, 0)}
              {data.body && renderField('Message', data.body, 1)}
              {data.to && (
                <Button
                  onPress={() => handleOpen(`sms:${data.to}${data.body ? `?body=${encodeURIComponent(data.body)}` : ''}`)}
                  variant="outline"
                  leftIcon={<MessageSquare size={16} />}
                >
                  Send SMS
                </Button>
              )}
            </>
          )}

          {(type === 'TEXT' || type === 'UNKNOWN') && (
            <>
              {Object.entries(data).map(([key, value], index) => (
                value && renderField(key, value, index)
              ))}
            </>
          )}
        </YStack>

        <YStack
          bg={isDark ? '$surfaceDark' : '$surface'}
          p="$3"
          br="$3"
          gap="$2"
        >
          <Text fontSize="$2" color={isDark ? '$textSecondaryDark' : '$textSecondary'}> 
            Raw Data
          </Text>
          <XStack ai="center" gap="$2">
            <Text fontSize="$2" color={isDark ? '$textPrimaryDark' : '$textPrimary'} flex={1} numberOfLines={1}> 
              {raw}
            </Text>
            <Button
              variant="ghost"
              size="sm"
              onPress={() => handleCopy(raw)}
              leftIcon={<Copy size={16} />}
            />
          </XStack>
        </YStack>
      </YStack>
    </MotiView>
  )
}
