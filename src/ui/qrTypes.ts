import { CalendarDays, IndianRupee, KeyRound, Link2, Mail, MapPin, MessageSquare, Phone, Text, UserRound, Wifi } from 'lucide-react-native'
import type { QRType } from '../utils/qrParser'

export const QR_TYPES = {
  UPI: { label: 'UPI payment', short: 'Pay', tint: '#7BE495', Icon: IndianRupee },
  URL: { label: 'Website', short: 'Links', tint: '#8FB8FF', Icon: Link2 },
  WIFI: { label: 'Wi-Fi network', short: 'Wi-Fi', tint: '#FFB65C', Icon: Wifi },
  VCARD: { label: 'Contact', short: 'Contacts', tint: '#FF9CC2', Icon: UserRound },
  EMAIL: { label: 'Email', short: 'Email', tint: '#FF8F80', Icon: Mail },
  PHONE: { label: 'Phone number', short: 'Phone', tint: '#6FE0E8', Icon: Phone },
  SMS: { label: 'Message', short: 'SMS', tint: '#C4A8FF', Icon: MessageSquare },
  GEO: { label: 'Location', short: 'Places', tint: '#B7E36B', Icon: MapPin },
  EVENT: { label: 'Calendar event', short: 'Events', tint: '#FFD86B', Icon: CalendarDays },
  OTP: { label: 'Two-factor key', short: '2FA', tint: '#E8C9A0', Icon: KeyRound },
  TEXT: { label: 'Text', short: 'Text', tint: '#D8D8CE', Icon: Text },
} satisfies Record<QRType, { label: string; short: string; tint: string; Icon: typeof Text }>

export function headline(type: QRType, data: Record<string, any>, raw: string): string {
  switch (type) {
    case 'UPI':
      return data.pn || data.pa || raw
    case 'URL':
      return raw.replace(/^(https?:\/\/)?(www\.)?/i, '').split(/[/?#]/)[0] || raw
    case 'WIFI':
      return data.ssid || 'Unnamed network'
    case 'VCARD':
      return data.name || data.organization || 'Contact'
    case 'EMAIL':
      return data.email || raw
    case 'PHONE':
    case 'SMS':
      return data.phone || raw
    case 'GEO':
      return data.label || `${data.latitude}, ${data.longitude}`
    case 'EVENT':
      return data.title || 'Event'
    case 'OTP':
      return data.issuer || data.account || 'Two-factor key'
    default:
      return raw
  }
}
