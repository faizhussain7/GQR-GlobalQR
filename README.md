# GlobalQR

> Universal QR scanner powered by zxing-cpp

[![Expo](https://img.shields.io/badge/Expo-58-000020?style=flat-square&logo=expo)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React_Native-0.88-61DAFB?style=flat-square&logo=react)](https://reactnative.dev)
[![Tamagui](https://img.shields.io/badge/Tamagui-3.2.1-FF6B35?style=flat-square&logo=tamagui)](https://tamagui.dev)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)
[![Platform](https://img.shields.io/badge/Platform-Android%20%7C%20iOS-blue?style=flat-square)]()

GlobalQR is a high-performance QR scanner built with Expo and React Native. Codes are decoded natively with zxing-cpp on Android and iOS.

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/logos/1-code-q/logo-dark.svg" />
  <img src="./assets/logos/1-code-q/logo.svg" alt="GlobalQR Logo" width="200" height="200" />
</picture>

</div>

## Features

- Scan all QR code types (UPI, URL, WiFi, vCard, Email, Phone, SMS, Text)
- Native zxing-cpp decoding from the camera or a saved photo
- Built-in browser with bookmarks, history and privacy settings
- Tamagui 3 design system with custom light and dark themes
- Light and dark mode support
- Scan history with timestamps
- Offline scanning
- Haptic feedback
- Smooth animations

## Tech Stack

| Layer | Technology | Version |
|-------|------------|---------|
| Framework | Expo | 58 |
| Runtime | React Native | 0.88 |
| UI | Tamagui | 3.2.1 |
| Decoding | zxing-cpp (local Expo module) | 2.3.0 |
| Camera | react-native-vision-camera | 4.7.2 |
| State | Zustand | 5.0.2 |
| Animations | Reanimated | 4.7 |

## Logos

| Folder in `assets/logos/` | Design |
|---|---|
| `1-code-q` (default) | Q holding a QR pattern |
| `2-pattern-q` | Q built from QR squares |
| `3-code-g` | G holding a QR pattern |
| `4-pattern-g` | G built from QR squares |

Each folder has SVG masters and PNGs for the app icon (light, dark, tinted), Android adaptive icon, splash screen and favicon. Users can switch the app icon in the app: tap the shapes button on the scanner screen. This needs a development or production build (not Expo Go).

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

[`modules/zxing`](modules/zxing) is a local Expo module around [zxing-cpp](https://github.com/zxing-cpp/zxing-cpp):

- `scanFrame(frame)`: VisionCamera frame processor for live scanning
- `decodeImage(uri)`: reads codes from a photo

It builds with the app. A development build is required (not Expo Go).

## Project Structure

```
gqr-globalqr/
├── app/                # Expo Router screens
├── src/
│   ├── components/     # Camera scanner
│   ├── features/       # Scanner, result, history, browser, icons
│   ├── store/          # Zustand stores
│   ├── ui/             # Tamagui design system
│   └── utils/          # QR parsing and UPI
├── modules/zxing/      # Native zxing-cpp module
└── assets/             # Logos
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
