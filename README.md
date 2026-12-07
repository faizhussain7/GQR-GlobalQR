# GlobalQR

> Universal QR Scanner with C++ native modules

[![Expo](https://img.shields.io/badge/Expo-58.0.23-000020?style=flat-square&logo=expo)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React_Native-0.81.5-61DAFB?style=flat-square&logo=react)](https://reactnative.dev)
[![Tamagui](https://img.shields.io/badge/Tamagui-3.2.1-FF6B35?style=flat-square&logo=tamagui)](https://tamagui.dev)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)
[![Platform](https://img.shields.io/badge/Platform-Android%20%7C%20iOS-blue?style=flat-square)]()

GlobalQR is a high-performance QR scanner built with Expo and React Native. It supports UPI, URLs, WiFi, vCards, emails, phone numbers, SMS, and plain text QR codes with C++ native modules for <50ms decoding.

## Features

- Scan all QR code types
- C++ native modules (ZXing + OpenCV)
- Tamagui UI with custom themes
- Light and dark mode
- Scan history
- Offline support

## Tech Stack

- **Framework**: Expo 58, React Native 0.81.5
- **UI**: Tamagui 3.2.1
- **Native**: C++ with JSI and TurboModules
- **Camera**: react-native-vision-camera
- **State**: Zustand 5.0.2
- **Animations**: Moti + Reanimated

## Installation

```bash
git clone https://github.com/faizhussain7/GQR-GlobalQR.git
cd GQR-GlobalQR
npm install
npx expo start
```

## Usage

```bash
# Android
npx expo run:android

# iOS
npx expo run:ios
```

## Native Modules

C++ modules for QR decoding and image processing:

- `QRScannerModule`: ZXing-based QR decoding
- `ImageProcessorModule`: OpenCV-powered image enhancement

Build with CMake:

```bash
cd cpp
cmake -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build
```

## Project Structure

```
gqr-globalqr/
├── app/                    # Expo Router
├── src/
│   ├── components/ui/     # Tamagui components
│   ├── features/          # Scanner, Result, History
│   ├── native/            # Native module wrappers
│   ├── store/             # Zustand store
│   └── theme/             # Tamagui configuration
├── cpp/                    # C++ native modules
└── assets/                 # Logo and images
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## License

MIT License - see [LICENSE](LICENSE) for details.

---

Made with love by faizhussain7
