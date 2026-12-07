# GlobalQR - Universal QR Scanner

<div align="center">

<img src="./assets/logo.png" alt="GlobalQR Logo" width="200" height="200" />

**Scan Any QR Code, Anywhere, Anytime**

[![Expo](https://img.shields.io/badge/Expo-58.0.23-000020?style=for-the-badge&logo=expo&logoColor=white)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React_Native-0.81.5-61DAFB?style=for-the-badge&logo=react&logoColor=white)](https://reactnative.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9.2-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tamagui](https://img.shields.io/badge/Tamagui-3.2.1-FF6B35?style=for-the-badge&logo=tamagui&logoColor=white)](https://tamagui.dev)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)
[![Platform](https://img.shields.io/badge/Platform-Android%20%7C%20iOS-blue?style=for-the-badge)]()

**GlobalQR** is a next-generation, high-performance QR scanner application that intelligently detects, decodes, and processes QR codes of all types with lightning speed and precision.

</div>

---

## Table of Contents

- [GlobalQR - Universal QR Scanner](#globalqr---universal-qr-scanner)
- [Table of Contents](#table-of-contents)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Installation](#-installation)
- [Usage](#-usage)
- [Project Structure](#-project-structure)
- [Configuration](#-configuration)
- [Native Modules](#-native-modules)
- [Contributing](#-contributing)
- [License](#-license)
- [Acknowledgments](#-acknowledgments)

---

## Features

### Universal QR Code Support

GlobalQR supports all major QR code types with intelligent classification:

| Type | Description | Actions |
|------|-------------|---------|
| **UPI** | Unified Payments Interface (India) | Open UPI app, Copy VPA |
| **URL** | Web links (http/https) | Open in browser, Copy |
| **WiFi** | WiFi network credentials | View SSID/Password, Copy |
| **vCard** | Contact information | Save to contacts, Copy |
| **Email** | Email addresses | Send email, Copy |
| **Phone** | Phone numbers | Call, Save, Copy |
| **SMS** | Text messages | Send SMS, Copy |
| **Text** | Plain text | Copy, Share |

### Performance Features

- **Lightning Fast**: C++ native modules with ZXing for <50ms QR decoding
- **Real-time Processing**: Frame-by-frame scanning with vision camera
- **Optimized**: OpenCV-powered image enhancement for better detection
- **Efficient**: Minimal memory footprint and battery usage

### UI/UX Features

- **Modern Design**: Tamagui-based UI with custom GQR color tokens
- **Tailwind Compatible**: Seamless migration from Tailwind/NativeWind
- **Theming**: Automatic light/dark mode with custom themes
- **Animations**: Smooth Moti animations throughout
- **Haptics**: Tactile feedback on all interactions
- **Responsive**: Works on all screen sizes and orientations

### Smart Features

- **Scan History**: Track all your scans with timestamps
- **Quick Actions**: Context-aware actions for each QR type
- **One-tap Copy**: Instantly copy any QR content
- **Offline Mode**: No internet required for scanning
- **Permission Management**: Graceful handling of camera permissions

---

## Tech Stack

### Core Framework

| Layer | Technology | Version | Purpose |
|-------|------------|---------|---------|
| **Framework** | Expo | 58.0.23 | Cross-platform development |
| **Runtime** | React Native | 0.81.5 | Native app runtime |
| **Language** | TypeScript | 5.9.2 | Type-safe development |
| **React** | React | 19.1.0 | UI library |

### Navigation

| Library | Version | Purpose |
|---------|---------|---------|
| Expo Router | 58.0.0 | File-based routing |
| React Navigation | 7.x | Navigation infrastructure |

### Camera & Scanning

| Library | Version | Purpose |
|---------|---------|---------|
| react-native-vision-camera | 4.7.2 | High-performance camera |
| C++ Native Modules | Custom | QR decoding & image processing |
| ZXing | Latest | QR code decoding |
| OpenCV | Latest | Image processing |

### UI & Styling

| Library | Version | Purpose |
|---------|---------|---------|
| Tamagui | 3.2.1 | UI component library |
| Moti | 0.30.0 | Animations |
| react-native-reanimated | 3.15.0 | Animation driver |
| lucide-react-native | 0.468.0 | Icon library |
| expo-linear-gradient | 15.0.7 | Gradient backgrounds |

### State Management

| Library | Version | Purpose |
|---------|---------|---------|
| Zustand | 5.0.2 | State management |
| AsyncStorage | 2.2.0 | Local storage |

### Native Modules Architecture

| Technology | Purpose |
|------------|---------|
| JSI (JavaScript Interface) | Direct C++ to JS communication |
| TurboModules | React Native New Architecture |
| Fabric | New renderer |
| CMake | C++ build system |

---

## Installation

### Prerequisites

- Node.js 18+ 
- npm 9+ or yarn 1.22+
- Expo CLI (`npm install -g expo-cli`)
- Android Studio (for Android development)
- Xcode (for iOS development)
- Android NDK (for native modules)
- CMake 3.10+

### Quick Start

```bash
# Clone the repository
git clone https://github.com/faizhussain7/GQR-GlobalQR.git
cd GQR-GlobalQR

# Install dependencies
npm install

# Start the development server
npx expo start

# Run on Android
npx expo run:android

# Run on iOS
npx expo run:ios
```

### Native Modules Setup

To build the C++ native modules:

```bash
# Navigate to cpp directory
cd cpp

# Create build directory
cmake -B build -DCMAKE_BUILD_TYPE=Release

# Build the modules
cmake --build build

# The built libraries will be in build/lib/
```

### Environment Variables

Create a `.env` file in the project root:

```env
EXPO_PUBLIC_APP_NAME=GlobalQR
EXPO_PUBLIC_APP_VERSION=1.0.0
EXPO_PUBLIC_CAMERA_PERMISSION_REQUIRED=true
```

---

## Usage

### Running the App

```bash
# Start development server
npx expo start

# Scan the QR code with Expo Go app
# Or run on physical device
npx expo run:android
npx expo run:ios
```

### Building for Production

```bash
# Build Android APK
eas build -p android --profile preview

# Build iOS IPA
eas build -p ios --profile preview
```

### Using Native Modules

The native modules are automatically linked. To use them:

```typescript
import { QRScanner } from '@native/QRScannerNative'

// Scan from image
const result = await QRScanner.scanFromImage(base64Image, width, height)

// Scan from camera frame
const result = await QRScanner.scanFromCameraFrame(frameData, width, height)
```

---

## Project Structure

```
gqr-globalqr/
├── app/                          # Expo Router entry points
│   ├── _layout.tsx               # Root layout with TamaguiProvider
│   ├── index.tsx                 # Scanner screen entry
│   ├── result.tsx                # Result screen entry
│   └── history.tsx               # History screen entry
│
├── src/
│   ├── components/               # Shared components
│   │   ├── QRScannerView.tsx     # Camera scanner component
│   │   └── ui/                  # Tamagui UI components
│   │       ├── Button/           # Custom Button component
│   │       │   ├── Button.tsx
│   │       │   └── index.ts
│   │       ├── Card/            # Custom Card component
│   │       │   ├── Card.tsx
│   │       │   └── index.ts
│   │       └── index.ts
│   │
│   ├── features/                # Feature modules
│   │   ├── scanner/             # QR Scanner feature
│   │   │   └── screens/
│   │   │       ├── ScannerScreen.tsx
│   │   │       └── index.ts
│   │   │
│   │   ├── result/              # Result display feature
│   │   │   ├── components/
│   │   │   │   ├── GenericResultCard.tsx
│   │   │   │   ├── UPIResultCard.tsx
│   │   │   │   └── index.ts
│   │   │   └── screens/
│   │   │       ├── ResultScreen.tsx
│   │   │       └── index.ts
│   │   │
│   │   └── history/             # Scan history feature
│   │       └── screens/
│   │           ├── HistoryScreen.tsx
│   │           └── index.ts
│   │
│   ├── native/                  # Native module wrappers
│   │   ├── QRScannerNative.ts    # QR Scanner TypeScript wrapper
│   │   ├── ImageProcessorNative.ts # Image Processor wrapper
│   │   └── index.ts
│   │
│   ├── store/                   # State management
│   │   └── useScanStore.ts       # Zustand store for scan state
│   │
│   ├── theme/                   # Tamagui theme configuration
│   │   ├── colors.ts             # Custom color tokens
│   │   ├── hooks.ts              # Theme hooks
│   │   ├── index.ts             # Theme exports
│   │   ├── spacing.ts           # Spacing tokens
│   │   └── typography.ts        # Typography tokens
│   │
│   └── utils/                   # Utility functions
│       ├── qrParser.ts          # QR content parser
│       ├── upiHandler.ts         # UPI handling logic
│       ├── scrapeUpiApps.js     # UPI app scraper
│       └── upi-apps.json         # UPI app database
│
├── cpp/                          # C++ Native Modules
│   ├── CMakeLists.txt            # CMake build configuration
│   ├── package.json             # Native module package.json
│   ├── include/                 # Public headers
│   │   ├── QRScannerModule.h
│   │   └── ImageProcessorModule.h
│   ├── QRScanner/               # QR Scanner module
│   │   ├── QRScannerModule.cpp
│   │   └── QRScanner.cpp
│   └── ImageProcessor/          # Image Processor module
│       └── ImageProcessorModule.cpp
│
├── assets/                       # Static assets
│   └── logo.png                 # App logo
│
├── tamagui.config.ts             # Tamagui configuration
├── babel.config.js              # Babel configuration
├── tsconfig.json                # TypeScript configuration
├── package.json                 # Project dependencies
├── app.json                     # Expo configuration
├── README.md                    # This file
└── MASTER_PLAN.md               # Migration plan
```

---

## Configuration

### Tamagui Configuration

The app uses Tamagui for styling with custom GQR color tokens:

```typescript
// tamagui.config.ts
import { createTamagui } from 'tamagui'

export const config = createTamagui({
  fonts: {
    body: { family: 'Inter', size: { 1: 14, 2: 16, 3: 18 } },
    heading: { family: 'Inter', size: { 1: 20, 2: 24, 3: 30 } },
  },
  themes: {
    light: {
      bg: '#f8fafc',
      color: '#0f172a',
      primary: '#3b82f6',
      // ... GQR custom colors
    },
    dark: {
      bg: '#040711',
      color: '#f8fafc',
      primary: '#3b82f6',
      // ... GQR custom colors
    },
  },
})
```

### Custom Color Tokens

GlobalQR uses a custom color system for different QR types:

| QR Type | Color | Hex Code |
|---------|-------|----------|
| UPI | Accent Green | #22c55e |
| URL | Accent Blue | #3b82f6 |
| WiFi | Accent Orange | #f97316 |
| vCard | Accent Pink | #ec4899 |
| Email | Accent Red | #ef4444 |
| Phone | Accent Cyan | #06b6d4 |
| Text | Gray | #334155 |

---

## Native Modules

### QR Scanner Module

**Purpose**: High-performance QR code decoding using ZXing library

**Methods**:
- `scanQRFromImage(imageData, width, height)` - Scan from base64 image
- `scanQRFromBuffer(buffer, width, height)` - Scan from raw pixel buffer

**Performance**: <50ms scan time (vs ~500ms with JavaScript)

**Implementation**: C++ with JSI and TurboModules

### Image Processor Module

**Purpose**: Advanced image processing using OpenCV

**Methods**:
- `enhanceQR(imageData, width, height, format)` - Enhance for QR detection
- `convertToGrayscale(imageData, width, height, format)` - Convert to grayscale
- `applyThreshold(imageData, width, height, format, threshold)` - Apply binary threshold

**Image Formats**:
- RGBA (0)
- RGB (1)
- GRAYSCALE (2)

**Implementation**: C++ with JSI and TurboModules

---

## Contributing

Contributions are welcome! Please follow these steps:

### Setting Up

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style

- Use TypeScript with strict mode
- Follow ESLint rules
- Use Prettier for formatting
- Write descriptive commit messages
- Add tests for new features
- Update documentation

### Pull Request Template

```markdown
## Description

Please include a summary of the change and which issue is fixed.

## Type of Change

- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation
- [ ] Refactor
- [ ] Performance improvement

## Testing

Describe the tests that you ran to verify your changes.

## Checklist

- [ ] My code follows the style guidelines
- [ ] I have performed a self-review of my code
- [ ] I have commented my code, particularly in hard-to-understand areas
- [ ] I have made corresponding changes to the documentation
- [ ] My changes generate no new warnings
- [ ] Any dependent changes have been merged
```

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

```
MIT License

Copyright (c) 2026 faizhussain7

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## Acknowledgments

- [Expo](https://expo.dev) - Cross-platform development framework
- [Tamagui](https://tamagui.dev) - UI component library
- [React Native](https://reactnative.dev) - Native app runtime
- [ZXing](https://github.com/zxing/zxing) - QR code decoding library
- [OpenCV](https://opencv.org) - Image processing library
- [React Native Vision Camera](https://github.com/mrousavy/react-native-vision-camera) - High-performance camera
- [Zustand](https://github.com/pmndrs/zustand) - State management
- [Moti](https://moti.fyi) - Animations

---

<div align="center">

**Made with love by faizhussain7**

[![GitHub](https://img.shields.io/badge/GitHub-faizhussain7-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/faizhussain7)
[![Twitter](https://img.shields.io/badge/Twitter-@faizhussain7-1DA1F2?style=for-the-badge&logo=twitter&logoColor=white)](https://twitter.com/faizhussain7)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-faizhussain7-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://linkedin.com/in/faizhussain7)

</div>

---

*Last updated: December 2026*
