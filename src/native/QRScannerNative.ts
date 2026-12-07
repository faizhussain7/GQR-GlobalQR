import { NativeModules, Platform } from 'react-native'

const isNativeModuleAvailable = (
  Platform.OS !== 'web' &&
  NativeModules.QRScannerModule !== undefined
)

const fallbackQRScanner = {
  scanQRFromImage: async (_imageData: string, _width: number, _height: number): Promise<string> => {
    return ''
  },
  scanQRFromBuffer: async (_buffer: string, _width: number, _height: number): Promise<string> => {
    return ''
  },
}

export const QRScannerNative = isNativeModuleAvailable
  ? NativeModules.QRScannerModule
  : fallbackQRScanner

export class QRScanner {
  static async scanFromImage(
    imageData: string,
    width: number,
    height: number,
    isBase64: boolean = true
  ): Promise<string | null> {
    try {
      const result = isBase64
        ? await QRScannerNative.scanQRFromImage(imageData, width, height)
        : await QRScannerNative.scanQRFromBuffer(imageData, width, height)
      return result || null
    } catch (error) {
      return null
    }
  }

  static async scanFromCameraFrame(
    frame: string,
    width: number,
    height: number
  ): Promise<string | null> {
    return this.scanFromImage(frame, width, height, false)
  }
}

export default QRScannerNative
