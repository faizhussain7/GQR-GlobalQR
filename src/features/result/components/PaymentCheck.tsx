import { useState } from 'react'
import { usePrefsStore } from '../../../store/usePrefsStore'
import { Input } from '../../../ui/Input'
import { Body, Box, Card, Label, Muted, Row } from '../../../ui/primitives'
import { buildPayUrl, isAmount } from '../../../utils/upi'
import UPIApps from './UPIApps'

export default function PaymentCheck({ raw, data }: { raw: string; data: Record<string, string> }) {
  const [amount, setAmount] = useState('')
  const rememberPayee = usePrefsStore((s) => s.rememberPayee)

  return (
    <Box gap={16}>
      <Card gap={4}>
        <Muted>Paying to</Muted>
        <Label fontSize={20}>{data.pn || 'Name not given'}</Label>
        <Body>{data.pa}</Body>
      </Card>

      {!data.am && (
        <Row gap={12}>
          <Label fontSize={24}>₹</Label>
          <Input
            style={{ flex: 1 }}
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            placeholder="Amount (optional)"
            aria-label="Amount in rupees"
          />
        </Row>
      )}
      {amount !== '' && !isAmount(amount) && <Muted>Enter a number with up to two decimals.</Muted>}

      {data.pa ? <UPIApps url={buildPayUrl(raw, amount)} onPay={() => rememberPayee(data.pa, data.pn ?? '')} /> : null}
    </Box>
  )
}
