import { IndianRupee, Link2, Mail, MessageSquare, Phone, Text, UserRound, Wifi } from 'lucide-react-native'
import type { QRType } from '../utils/qrParser'

// Every type has an icon and a label, so colour is never the only signal.
export const QR_TYPES = {
  UPI: { label: 'UPI payment', short: 'Pay', tint: '#7BE495', Icon: IndianRupee },
  URL: { label: 'Website', short: 'Links', tint: '#8FB8FF', Icon: Link2 },
  WIFI: { label: 'Wi-Fi network', short: 'Wi-Fi', tint: '#FFB65C', Icon: Wifi },
  VCARD: { label: 'Contact', short: 'Contacts', tint: '#FF9CC2', Icon: UserRound },
  EMAIL: { label: 'Email', short: 'Email', tint: '#FF8F80', Icon: Mail },
  PHONE: { label: 'Phone number', short: 'Phone', tint: '#6FE0E8', Icon: Phone },
  SMS: { label: 'Message', short: 'SMS', tint: '#C4A8FF', Icon: MessageSquare },
  TEXT: { label: 'Text', short: 'Text', tint: '#D8D8CE', Icon: Text },
} satisfies Record<QRType, { label: string; short: string; tint: string; Icon: typeof Text }>

/** The one line that best identifies a scan. */
export function headline(type: QRType, data: Record<string, any>, raw: string): string {
  switch (type) {
    case 'UPI':
      return data.pn || data.pa || raw
    case 'URL':
      return raw.replace(/^https?:\/\/(www\.)?/i, '').split(/[/?#]/)[0] || raw
    case 'WIFI':
      return data.ssid || 'Unnamed network'
    case 'VCARD':
      return data.name || data.organization || 'Contact'
    case 'EMAIL':
      return data.email || raw
    case 'PHONE':
    case 'SMS':
      return data.phone || raw
    default:
      return raw
  }
}
