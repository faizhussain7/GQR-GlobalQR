import { NativeModules, Platform } from 'react-native'

export type ImageFormat = 'RGBA' | 'RGB' | 'GRAYSCALE'

const isNativeModuleAvailable = (
  Platform.OS !== 'web' &&
  NativeModules.ImageProcessorModule !== undefined
)

const fallbackImageProcessor = {
  enhanceQR: async (
    imageData: ArrayBuffer,
    _width: number,
    _height: number,
    _format: number
  ): Promise<ArrayBuffer> => {
    return imageData
  },
  convertToGrayscale: async (
    imageData: ArrayBuffer,
    _width: number,
    _height: number,
    _format: number
  ): Promise<ArrayBuffer> => {
    return imageData
  },
  applyThreshold: async (
    imageData: ArrayBuffer,
    _width: number,
    _height: number,
    _format: number,
    _threshold: number
  ): Promise<ArrayBuffer> => {
    return imageData
  },
}

export const ImageProcessorNative = isNativeModuleAvailable
  ? NativeModules.ImageProcessorModule
  : fallbackImageProcessor

export const formatToNumber = (format: ImageFormat): number => {
  switch (format) {
    case 'RGBA':
      return 0
    case 'RGB':
      return 1
    case 'GRAYSCALE':
      return 2
    default:
      return 0
  }
}

export class ImageProcessor {
  static async enhanceForQR(
    imageData: ArrayBuffer,
    width: number,
    height: number,
    format: ImageFormat = 'RGBA'
  ): Promise<ArrayBuffer> {
    try {
      return await ImageProcessorNative.enhanceQR(
        imageData,
        width,
        height,
        formatToNumber(format)
      )
    } catch (error) {
      return imageData
    }
  }

  static async toGrayscale(
    imageData: ArrayBuffer,
    width: number,
    height: number,
    format: ImageFormat = 'RGBA'
  ): Promise<ArrayBuffer> {
    try {
      return await ImageProcessorNative.convertToGrayscale(
        imageData,
        width,
        height,
        formatToNumber(format)
      )
    } catch (error) {
      return imageData
    }
  }

  static async threshold(
    imageData: ArrayBuffer,
    width: number,
    height: number,
    format: ImageFormat = 'GRAYSCALE',
    threshold: number = 128
  ): Promise<ArrayBuffer> {
    try {
      return await ImageProcessorNative.applyThreshold(
        imageData,
        width,
        height,
        formatToNumber(format),
        threshold
      )
    } catch (error) {
      return imageData
    }
  }
}

export default ImageProcessorNative
