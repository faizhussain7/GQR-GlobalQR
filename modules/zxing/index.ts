import { requireNativeModule } from 'expo'
import { VisionCameraProxy, type Frame } from 'react-native-vision-camera'

type Barcode = { text: string; format: string }

export type LiveCode = Barcode & { id: number; seen: boolean; points: number[]; aspect: number }

const native = requireNativeModule<{ decodeImage(uri: string): Promise<Barcode[]> }>('Zxing')
const plugin = VisionCameraProxy.initFrameProcessorPlugin('scanZxing', {})

export function decodeImage(uri: string): Promise<Barcode[]> {
  return native.decodeImage(uri)
}

export function scanFrame(frame: Frame): LiveCode[] {
  'worklet'
  if (plugin == null) throw new Error('The scanZxing frame processor plugin is not installed')
  return plugin.call(frame) as unknown as LiveCode[]
}
