<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/logos/1-code-q/logo-dark.svg" />
  <img src="./assets/logos/1-code-q/logo.svg" alt="GlobalQR" width="168" />
</picture>

# GlobalQR

**Point. Read. Check. Then act.**

A QR and barcode scanner that tells you what a code will do,<br />
and what looks wrong with it, before you act. Decoding happens on your phone.

[![Latest release](https://img.shields.io/github/v/release/faizhussain7/GQR-GlobalQR?style=for-the-badge&color=C8F751&labelColor=0B0C0F&label=Version)](https://github.com/faizhussain7/GQR-GlobalQR/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/faizhussain7/GQR-GlobalQR/total?style=for-the-badge&color=C8F751&labelColor=0B0C0F&label=Downloads)](https://github.com/faizhussain7/GQR-GlobalQR/releases)
[![Expo SDK 58](https://img.shields.io/badge/Expo_SDK-58-0B0C0F?style=for-the-badge&logo=expo&logoColor=white)](https://expo.dev)
[![React Native 0.88](https://img.shields.io/badge/React_Native-0.88-0B0C0F?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactnative.dev)
[![zxing-cpp 3.2.2](https://img.shields.io/badge/zxing--cpp-3.2.2-C8F751?style=for-the-badge&logo=cplusplus&logoColor=0B0C0F&labelColor=C8F751)](https://github.com/zxing-cpp/zxing-cpp)
[![MIT License](https://img.shields.io/badge/License-MIT-0B0C0F?style=for-the-badge)](LICENSE)

**[Download the latest APK](https://github.com/faizhussain7/GQR-GlobalQR/releases/latest/download/GlobalQR.apk)** · [All releases](https://github.com/faizhussain7/GQR-GlobalQR/releases)

[Check before you act](#check-before-you-act) · [Features](#features) · [Download](#download) · [Quick start](#quick-start) · [How it works](#how-it-works) · [Scanner module](#scanner-module) · [Privacy](#privacy)

</div>

---

## Check before you act

Every scan gets a plain verdict, with the reason, and it can be read aloud.

| Verdict | Meaning | Examples |
|---|---|---|
| 🟢 **No warning signs** | Opens straight away | An ordinary website, a payee you have paid before |
| 🟡 **Check first** | Held on the camera | A first-time payee, a shortened or unencrypted link, an open Wi-Fi network |
| 🔴 **Stop and check** | Held on the camera | A known payee with a new UPI ID, a look-alike web address |

**Swapped payment stickers.** GlobalQR remembers the UPI ID behind each name you pay. If the same name later shows a different ID, it warns you.

> [!IMPORTANT]
> Green means no warning signs were found, not that a code is safe. The payee memory only covers people whose payment you have opened from GlobalQR.

## Features

<table>
<tr>
<td width="50%" valign="top">

### Shortcuts
- App icon shortcuts on Android and iOS, with optional recent scans
- Android: pinned shortcuts, a home screen widget and four quick settings tiles
- iOS: Siri, Spotlight and the Shortcuts app

### Scan
- Live camera scanning with torch and haptic feedback
- Read a code from a photo, or share an image to GlobalQR
- Pinch to zoom, tap to focus, and pick when several codes are in view
- Live mode that labels every code in view as safe, check first or stop, before you tap
- Batch mode to scan many codes in a row and share the list
- Paste a copied screenshot, picture or text
- zxing-cpp decoding, including rotated and inverted codes

</td>
<td width="50%" valign="top">

### Understand
- Each code is sorted by type and broken into readable fields
- Tap any field to copy it, or share the raw content

### Share
- Create UPI, Wi-Fi, contact and link codes
- **My codes**: keep up to eight and show them full screen at full brightness
- Tip the card in 3D, double tap to flip it for details, hold to copy, flick for the next one
- Share a code as an image, or ask for a set amount with a UPI code

</td>
</tr>
<tr>
<td width="50%" valign="top">

### Browse
- Built-in browser with bookmarks and history
- Google, DuckDuckGo, Bing or Brave search
- Private mode, JavaScript and cookie controls

</td>
<td width="50%" valign="top">

### Keep
- The last 100 scans, saved on your device
- Search, star, add notes and export to CSV
- Back up and restore history and your codes
- Optional product names for barcodes, from Open Food Facts
- System, light and dark themes, four app icons, optional haptics and scan history, an animated tour you can replay from Settings

</td>
</tr>
</table>

## What it reads

| Code | What you see | What you can do |
|---|---|---|
| **UPI payment** | Payee, amount, UPI ID, note, reference | Set a missing amount and pick an installed UPI app |
| **Link** | The full address and any warnings | Open in the app or the system browser |
| **Wi-Fi** | Network, password (hidden until revealed), security | Join the network or copy the password |
| **Contact** (vCard, MECARD) | Name, phone, email, organisation, website | Save, call or email |
| **Location** | Place and coordinates | Open the map |
| **Calendar event** | Title, place and times | Add to calendar |
| **Email** | Recipient, subject, message | Write the email |
| **Phone** | Number | Call |
| **SMS** | Number and message | Send the message |
| **Two-factor key** | Service, account, setup key (hidden until revealed). Never saved to history | Open in your authenticator |
| **Barcode or text** | The content as it is | Copy it, or search a product number |

**Formats:** QR, Micro QR, rMQR, Data Matrix, Aztec, PDF417, MaxiCode, Code 39, Code 93, Code 128, Codabar, ITF, DataBar, EAN-13, EAN-8, UPC-A and UPC-E.

## Download

1. Download the [latest GlobalQR.apk](https://github.com/faizhussain7/GQR-GlobalQR/releases/latest/download/GlobalQR.apk). The link always points to the newest release.
2. Open the file on your Android phone. If asked, allow your browser or file app to install apps.
3. To update, install the newer APK over the old one. Your data stays.

To check the file, compare `shasum -a 256 GlobalQR.apk` with `SHA256SUMS.txt` on the release page.

## Quick start

GlobalQR contains native code, so it needs a **development build**. It does not run in Expo Go.

**You need:** Node.js (LTS), plus Android Studio for Android, or macOS with Xcode and CocoaPods for iOS.

```bash
git clone https://github.com/faizhussain7/GQR-GlobalQR.git
cd GQR-GlobalQR
npm install

npx expo run:android --device
npx expo run:ios --device
```

| Script | Does |
|---|---|
| `npm start` | Starts Metro for an installed development build |
| `npm run android` | Builds and runs on Android |
| `npm run ios` | Builds and runs on iOS |
| `npm run typecheck` | Checks TypeScript types |
| `npm run lint` | Runs ESLint |

> [!TIP]
> After changing native settings in `app.json` or adding a native package, regenerate the native projects with `npx expo prebuild --clean`, then build again.

## How it works

```mermaid
flowchart LR
    A[Camera frame] --> C[zxing-cpp]
    B[Saved photo] --> C
    C --> D[Parser]
    D --> V{Safety check}
    V -->|warning signs| P[Preview on camera]
    V -->|none| E[Result screen]
    P --> E
    E --> F[Browser, payment, call, copy]
    E --> G[(History on device)]
```

Camera frames are read natively by a VisionCamera frame processor, at up to 8 frames per second. Only the decoded text reaches JavaScript.

## Scanner module

[`modules/zxing`](modules/zxing) is a local Expo module that wraps [zxing-cpp](https://github.com/zxing-cpp/zxing-cpp) for both platforms.

```ts
import { decodeImage, scanFrame } from './modules/zxing'

const codes = await decodeImage(uri)

const frameProcessor = useFrameProcessor((frame) => {
  'worklet'
  const codes = scanFrame(frame)
}, [])
```

Both return a list of `{ text, format }`.

| Platform | Language | zxing-cpp comes from |
|---|---|---|
| Android | Kotlin | Maven: `io.github.zxing-cpp:android` |
| iOS | Swift and Objective-C++ | CocoaPods, using the [podspec in `vendor/`](modules/zxing/vendor/zxing-cpp.podspec) |

## Built with

| Area | Choice |
|---|---|
| App | Expo SDK 58, React Native 0.88, React 19, TypeScript |
| Navigation | Expo Router with typed routes |
| Interface | Tamagui 3 (including dialogs, inputs and switches), Space Grotesk, Lucide icons |
| Lists | FlashList 2 |
| Motion | Reanimated 4 |
| Camera | react-native-vision-camera 4 |
| Browser | react-native-webview |
| Create and share | react-native-qrcode-svg, expo-sharing, expo-speech |
| State | Zustand with AsyncStorage |

## Project structure

```
app/                  Screens and routes
src/
  components/         Camera scanner
  features/           Scanner, result, history, create, my code, browser, shortcuts, settings, intro
  store/              Scan, browser and preference state
  ui/                 Design system
  utils/              Parsing, safety checks and payment links
modules/zxing/        Native scanner module
modules/device/       Native actions: payment apps, Wi-Fi, contacts, calendar, brightness, tiles, shortcuts, widget
assets/logos/         Four logo variants
```

## Privacy

- Codes are decoded and checked on your device.
- Scan history, payees, your own code, bookmarks and browsing history are stored on your device.
- The app uses the network when you browse or search for a product, to load app icons from Google Play and, only if you turn it on, to look up product names on Open Food Facts.

To report a security problem, see [SECURITY.md](SECURITY.md).

## Icons

Pick the one you like on the **Icons & shortcuts** screen, from the grid button on the scanner screen.

<div align="center">

| <img src="./assets/logos/1-code-q/icon.png" width="96" alt="Code Q icon" /> | <img src="./assets/logos/2-pattern-q/icon.png" width="96" alt="Pattern Q icon" /> | <img src="./assets/logos/3-code-g/icon.png" width="96" alt="Code G icon" /> | <img src="./assets/logos/4-pattern-g/icon.png" width="96" alt="Pattern G icon" /> |
|:---:|:---:|:---:|:---:|
| **Code Q** (default) | **Pattern Q** | **Code G** | **Pattern G** |

</div>

## Status

GlobalQR is in active development.

- The iOS build has not been verified yet.
- The browser has a single tab.
- Sharing an image to GlobalQR, pinned shortcuts, the home screen widget and quick settings tiles are Android only.
- iOS has no widgets or Control Center controls yet.
- On iOS, only BHIM, CRED, Google Pay, Paytm and PhonePe are detected, and joining Wi-Fi needs the Hotspot Configuration capability.

## Contributing

Issues and pull requests are welcome. Fork the repository, create a branch, run `npm run typecheck`, and open a pull request that describes the change.

## License

[MIT](LICENSE) © 2026 MFH App Studio ([faizhussain7](https://github.com/faizhussain7)). Open source components are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
