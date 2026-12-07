# GlobalQR

> Universal QR Scanner with C++ native modules

[![Expo](https://img.shields.io/badge/Expo-58.0.23-000020?style=flat-square&logo=expo)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React_Native-0.81.5-61DAFB?style=flat-square&logo=react)](https://reactnative.dev)
[![Tamagui](https://img.shields.io/badge/Tamagui-3.2.1-FF6B35?style=flat-square&logo=tamagui)](https://tamagui.dev)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)
[![Platform](https://img.shields.io/badge/Platform-Android%20%7C%20iOS-blue?style=flat-square)]()

GlobalQR is a high-performance QR scanner built with Expo and React Native. It supports all major QR code types with C++ native modules for <50ms decoding.

<div align="center">

<img src="./assets/logo.svg" alt="GlobalQR Logo" width="200" height="200" />

</div>

## Features

- Scan all QR code types (UPI, URL, WiFi, vCard, Email, Phone, SMS, Text)
- C++ native modules (ZXing + OpenCV) for lightning-fast decoding
- Tamagui UI with custom brand themes
- Light and dark mode support
- Scan history with timestamps
- Offline scanning
- Haptic feedback
- Smooth animations

## Tech Stack

| Layer | Technology | Version |
|-------|------------|---------|
| Framework | Expo | 58.0.23 |
| Runtime | React Native | 0.81.5 |
| UI | Tamagui | 3.2.1 |
| Native | C++ with JSI & TurboModules | Custom |
| Camera | react-native-vision-camera | 4.7.2 |
| State | Zustand | 5.0.2 |
| Animations | Moti + Reanimated | 0.30.0 + 3.15.0 |

## Brand Identity

GlobalQR features a professional brand identity system:

- **Logo**: Concentric QR-inspired geometry with central scanning eye
- **Colors**: Blue (#1e40af) to Green (#059669) gradient
- **Typography**: Inter font family
- **Variants**: Light mode, Dark mode, Favicon

See [assets/logo-design.md](assets/logo-design.md) for complete brand guidelines.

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

- `QRScannerModule`: ZXing-based QR decoding (<50ms)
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
└── assets/                 # Brand assets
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
