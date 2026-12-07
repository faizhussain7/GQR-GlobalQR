import * as Haptics from 'expo-haptics'
import { useRouter } from 'expo-router'
import { getAppIconName, setAlternateAppIcon, supportsAlternateIcons } from 'expo-alternate-app-icons'
import { ArrowLeft, Check } from 'lucide-react-native'
import { useState } from 'react'
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, useColorScheme, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { colors } from '../../../theme/colors'

// `name: null` is the default icon. Other names must match app.json.
const ICONS = [
  { name: null, label: 'Code Q', preview: require('../../../../assets/logos/1-code-q/icon.png') },
  { name: 'PatternQ', label: 'Pattern Q', preview: require('../../../../assets/logos/2-pattern-q/icon.png') },
  { name: 'CodeG', label: 'Code G', preview: require('../../../../assets/logos/3-code-g/icon.png') },
  { name: 'PatternG', label: 'Pattern G', preview: require('../../../../assets/logos/4-pattern-g/icon.png') },
] as const

type IconName = (typeof ICONS)[number]['name']

export default function IconPickerScreen() {
  const router = useRouter()
  const isDark = useColorScheme() === 'dark'
  const [selected, setSelected] = useState<string | null>(() =>
    supportsAlternateIcons ? getAppIconName() : null
  )
  const [busy, setBusy] = useState(false)

  const text = isDark ? colors.textPrimaryDark : colors.textPrimary
  const muted = isDark ? colors.textSecondaryDark : colors.textSecondary

  const choose = async (name: IconName) => {
    if (name === selected || busy) return
    setBusy(true)
    try {
      await setAlternateAppIcon(name)
      setSelected(name)
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    } catch {
      Alert.alert('Could not change the icon', 'Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <SafeAreaView
      style={[styles.screen, { backgroundColor: isDark ? colors.backgroundDark : colors.background }]}
    >
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <ArrowLeft size={24} color={text} />
        </Pressable>
        <Text style={[styles.title, { color: text }]}>App icon</Text>
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {!supportsAlternateIcons && (
          <Text style={{ color: muted }}>This device does not support changing the app icon.</Text>
        )}
        {ICONS.map((icon) => {
          const active = icon.name === selected
          return (
            <Pressable
              key={icon.label}
              onPress={() => choose(icon.name)}
              disabled={!supportsAlternateIcons || busy}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
              style={[
                styles.row,
                {
                  backgroundColor: isDark ? colors.surfaceDark : colors.surface,
                  borderColor: active ? colors.accentBlue : isDark ? colors.borderDark : colors.border,
                },
              ]}
            >
              <Image source={icon.preview} style={styles.preview} />
              <Text style={[styles.label, { color: text }]}>{icon.label}</Text>
              {active && <Check size={22} color={colors.accentBlue} />}
            </Pressable>
          )
        })}
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 20 },
  title: { fontSize: 20, fontWeight: '600' },
  list: { paddingHorizontal: 20, paddingBottom: 48, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 12, borderRadius: 16, borderWidth: 2 },
  preview: { width: 64, height: 64, borderRadius: 14 },
  label: { flex: 1, fontSize: 16, fontWeight: '600' },
})
