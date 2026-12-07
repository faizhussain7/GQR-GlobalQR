import * as Speech from 'expo-speech'
import { CircleCheck, OctagonAlert, TriangleAlert, Volume2 } from 'lucide-react-native'
import { useEffect } from 'react'
import { Body, Box, IconButton, Label, Row } from '../../../ui/primitives'
import type { Verdict } from '../../../utils/safety'

export const LEVELS = {
  clear: { title: 'No warning signs', color: '#7BE495', Icon: CircleCheck },
  caution: { title: 'Check first', color: '#FFC857', Icon: TriangleAlert },
  danger: { title: 'Stop and check', color: '#FF8F80', Icon: OctagonAlert },
}

export default function VerdictCard({ verdict }: { verdict: Verdict }) {
  const { title, color, Icon } = LEVELS[verdict.level]

  useEffect(() => () => void Speech.stop(), [])

  const readAloud = () => {
    Speech.stop()
    Speech.speak([title, verdict.summary, ...verdict.reasons].join('. '))
  }

  return (
    <Box gap={8} padding={20} borderRadius={24} backgroundColor={color as any} role="alert">
      <Row gap={12}>
        <Icon size={28} color="#0B0C0F" />
        <Box flex={1}>
          <Label color="#0B0C0F" fontSize={20}>
            {title}
          </Label>
        </Box>
        <IconButton Icon={Volume2} label="Read aloud" size={40} color="#0B0C0F" background="rgba(255,255,255,0.5)" onPress={readAloud} />
      </Row>
      <Body color="#0B0C0F">{verdict.summary}</Body>
      {verdict.reasons.map((reason) => (
        <Body key={reason} color="#0B0C0F">
          • {reason}
        </Body>
      ))}
    </Box>
  )
}
