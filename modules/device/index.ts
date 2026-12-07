import { requireOptionalNativeModule } from 'expo'

export type UpiApp = { name: string; packageName: string; icon: string }

type DeviceModule = {
  getUpiApps(): Promise<UpiApp[]>
  payWith(url: string, packageName: string): Promise<void>
  addContact(name: string, phone: string, email: string, company: string): Promise<void>
  addEvent(title: string, location: string, begin: number, end: number): Promise<void>
  addWifi(ssid: string, password: string, security: string, hidden: boolean): Promise<boolean>
  takeSharedImage(): Promise<string | null>
  setFullBrightness?(on: boolean): Promise<void>
  addListener(event: 'onSharedImage', listener: (payload: { uri: string }) => void): { remove(): void }
}

export const device = requireOptionalNativeModule<DeviceModule>('Device')
