import { requireOptionalNativeModule } from 'expo'

export type UpiApp = { name: string; packageName: string; icon: string }

type RecentShortcut = { id: string; label: string; url: string }
export type ShortcutSupport = { pin: boolean; widget: boolean; tile: boolean }

type DeviceModule = {
  getUpiApps(): Promise<UpiApp[]>
  payWith(url: string, packageName: string): Promise<void>
  addContact(name: string, phone: string, email: string, company: string): Promise<void>
  addEvent(title: string, location: string, begin: number, end: number): Promise<void>
  addWifi(ssid: string, password: string, security: string, hidden: boolean): Promise<boolean>
  takeSharedImage(): Promise<string | null>
  setFullBrightness?(on: boolean): Promise<void>
  addListener(event: 'onSharedImage', listener: (payload: { uri: string }) => void): { remove(): void }
  addListener(event: 'onShortcut', listener: () => void): { remove(): void }
  // Optional: missing until the app is rebuilt, or on the other platform.
  setRecentShortcuts?(items: RecentShortcut[]): Promise<void>
  takeShortcutUrl?(): Promise<string | null>
  getShortcutSupport?(): Promise<ShortcutSupport>
  pinShortcut?(id: string, label: string, url: string, icon: string): Promise<boolean>
  pinWidget?(): Promise<boolean>
  addQuickTile?(name: string): Promise<boolean>
}

export const device = requireOptionalNativeModule<DeviceModule>('Device')
