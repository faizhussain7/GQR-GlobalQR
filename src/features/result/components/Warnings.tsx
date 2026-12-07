import { ShieldAlert, type LucideIcon } from 'lucide-react-native'
import { usePalette } from '../../../ui/palette'
import { Body, Box, Card, Row } from '../../../ui/primitives'

export default function Warnings({ messages, Icon = ShieldAlert }: { messages: string[]; Icon?: LucideIcon }) {
  const palette = usePalette()
  return (
    <Card gap={12} borderColor="danger" role="alert">
      {messages.map((message) => (
        <Row key={message} gap={12}>
          <Icon size={20} color={palette.danger} />
          <Box flex={1}>
            <Body>{message}</Body>
          </Box>
        </Row>
      ))}
    </Card>
  )
}
