import { PackageSearch } from 'lucide-react-native'
import { useEffect, useState } from 'react'
import { ActivityIndicator, Image } from 'react-native'
import { usePrefsStore } from '../../../store/usePrefsStore'
import { showDialog } from '../../../ui/dialog'
import { usePalette } from '../../../ui/palette'
import { Body, Box, Button, Card, Label, Muted, Row } from '../../../ui/primitives'
import { findProduct, type Product } from '../../../utils/product'

export default function ProductCard({ code }: { code: string }) {
  const palette = usePalette()
  const allowed = usePrefsStore((s) => s.lookupProducts)
  const setPref = usePrefsStore((s) => s.setPref)
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{ key: string; product?: Product | null; failed?: boolean }>({ key: '' })
  const key = `${code}:${attempt}`

  useEffect(() => {
    if (!allowed) return
    let live = true
    findProduct(code).then(
      (product) => live && setResult({ key, product }),
      () => live && setResult({ key, failed: true })
    )
    return () => {
      live = false
    }
  }, [allowed, code, key])

  if (!allowed) {
    return (
      <Button
        kind="secondary"
        Icon={PackageSearch}
        onPress={() =>
          showDialog(
            'Look up product names?',
            'Barcode numbers you open will be sent to Open Food Facts. You can turn this off in Settings.',
            [
              { text: 'Not now', style: 'cancel' },
              { text: 'Turn on', onPress: () => setPref('lookupProducts', true) },
            ]
          )
        }
      >
        Look up product name
      </Button>
    )
  }

  const current = result.key === key ? result : null

  return (
    <Card paddingVertical={16} paddingHorizontal={16}>
      {!current ? (
        <Row gap={12}>
          <ActivityIndicator color={palette.color} />
          <Body>Looking up the product…</Body>
        </Row>
      ) : current.failed ? (
        <Box gap={12}>
          <Body>Could not reach Open Food Facts.</Body>
          <Button kind="secondary" onPress={() => setAttempt((n) => n + 1)}>
            Try again
          </Button>
        </Box>
      ) : current.product ? (
        <Row gap={14}>
          {current.product.image ? (
            <Image
              source={{ uri: current.product.image }}
              style={{ width: 72, height: 72, borderRadius: 16, backgroundColor: '#FFFFFF' }}
              resizeMode="contain"
            />
          ) : null}
          <Box flex={1}>
            <Label numberOfLines={3}>{current.product.name}</Label>
            <Muted numberOfLines={2}>{[current.product.brand, current.product.quantity].filter(Boolean).join(' · ')}</Muted>
            <Muted>From Open Food Facts</Muted>
          </Box>
        </Row>
      ) : (
        <Body>Open Food Facts has no product with this number.</Body>
      )}
    </Card>
  )
}
