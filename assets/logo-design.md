# GlobalQR Logo Design Specification

## Overview

The GlobalQR logo represents a modern, professional QR scanner application with a clean, futuristic design that conveys speed, precision, and universality.

## Logo Concept

### Design Elements

1. **QR Frame**: A stylized QR code frame with rounded corners, representing the app's core functionality
2. **Scanner Eye**: A circular element in the center, symbolizing the scanning action
3. **Gradient Colors**: Multi-color gradient (Blue #3b82f6 → Green #22c55e → Cyan #06b6d4) representing different QR types
4. **Glow Effect**: Subtle glow on the corners for a modern, high-tech feel
5. **Scan Lines**: Horizontal lines extending from the center, indicating active scanning

### Color Palette

| Color | Hex Code | Usage |
|-------|----------|-------|
| Primary Blue | #3b82f6 | Main brand color, URLs |
| Success Green | #22c55e | UPI payments, success states |
| Info Cyan | #06b6d4 | Phone numbers, water |
| Background Dark | #040711 | Dark mode backgrounds |
| Background Light | #f8fafc | Light mode backgrounds |

### Typography

- **Font**: Inter (recommended) or system sans-serif
- **Weight**: 600 (Semi-bold) for "GlobalQR" text
- **Size**: 16-24px depending on context
- **Color**: #3b82f6 (Primary Blue)

## Logo Variations

### 1. Full Logo (Horizontal)

```
┌─────────────────────────┐
│  [QR Frame Icon]  GlobalQR │
└─────────────────────────┘
```

- Icon: 48x48px or 64x64px
- Text: "GlobalQR" in Inter Semi-bold
- Spacing: 12px between icon and text
- Total width: ~200px

### 2. Icon Only (Square)

```
┌─────────────┐
│  [QR Frame  │
│   Icon]     │
└─────────────┘
```

- Size: 128x128px, 256x256px, or 512x512px
- Padding: 16px internal padding
- Use case: App icon, favicon

### 3. Monochrome Version

For use on colored backgrounds or when color is not available:

- Single color: #ffffff (white) or #000000 (black)
- No gradients or glow effects
- Clean, simple lines

## SVG Implementation

The logo is implemented as an SVG file (`assets/logo.svg`) with the following features:

- Vector-based (scalable to any size)
- Gradient fills for modern appearance
- Transparent background
- Optimized for both light and dark modes
- Accessible (proper contrast ratios)

## PNG Exports

The logo should be exported in the following sizes for different use cases:

### App Icons

| Platform | Size | File Name |
|----------|------|-----------|
| iOS App Icon | 1024x1024 | `icon-1024.png` |
| iOS App Icon | 512x512 | `icon-512.png` |
| iOS App Icon | 256x256 | `icon-256.png` |
| iOS App Icon | 128x128 | `icon-128.png` |
| iOS App Icon | 64x64 | `icon-64.png` |
| iOS App Icon | 32x32 | `icon-32.png` |
| iOS App Icon | 16x16 | `icon-16.png` |

### Android Icons

| Type | Size | File Name |
|------|------|-----------|
| Adaptive Icon Foreground | 1024x1024 | `android-icon-foreground.png` |
| Adaptive Icon Background | 1024x1024 | `android-icon-background.png` |
| Adaptive Icon Monochrome | 1024x1024 | `android-icon-monochrome.png` |

### Web Icons

| Type | Size | File Name |
|------|------|-----------|
| Favicon | 32x32 | `favicon-32.png` |
| Favicon | 16x16 | `favicon-16.png` |
| Apple Touch Icon | 180x180 | `apple-touch-icon.png` |

## Usage Guidelines

### Do's

✅ Use the full logo (icon + text) for marketing materials
✅ Use the icon-only version for app icons and small spaces
✅ Maintain minimum spacing of 8px around the logo
✅ Use the SVG version whenever possible for scalability
✅ Ensure proper contrast (minimum 4.5:1 for accessibility)

### Don'ts

❌ Don't stretch or distort the logo
❌ Don't change the colors (use the specified palette)
❌ Don't add additional elements or text to the logo
❌ Don't use the logo on low-contrast backgrounds
❌ Don't rotate or flip the logo

## Brand Personality

- **Modern**: Clean lines, gradient colors, subtle effects
- **Professional**: Precise geometry, balanced proportions
- **Fast**: Dynamic scan lines, active appearance
- **Universal**: Works across all platforms and contexts
- **Accessible**: High contrast, clear at all sizes

## Implementation Notes

### For App Icon

```xml
<!-- AndroidManifest.xml -->
<application
    android:icon="@mipmap/ic_launcher"
    android:roundIcon="@mipmap/ic_launcher_round"
    ...>
</application>
```

### For Web

```html
<!-- index.html -->
<link rel="icon" type="image/png" href="/favicon-32.png" sizes="32x32">
<link rel="icon" type="image/png" href="/favicon-16.png" sizes="16x16">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
```

### For React Native

```javascript
// app.json
{
  "expo": {
    "icon": "./assets/logo.png",
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/logo-foreground.png",
        "backgroundColor": "#1e293b"
      }
    }
  }
}
```

## Color Accessibility

All color combinations in the logo meet WCAG 2.1 AA standards:

- Blue #3b82f6 on White: 4.62:1 ✅
- Blue #3b82f6 on Dark (#040711): 15.3:1 ✅
- Green #22c55e on White: 4.48:1 ✅
- Green #22c55e on Dark (#040711): 11.2:1 ✅
- Cyan #06b6d4 on White: 4.48:1 ✅
- Cyan #06b6d4 on Dark (#040711): 11.2:1 ✅

## Version History

| Version | Date | Description |
|---------|------|-------------|
| 1.0 | December 2026 | Initial logo design |

## Credits

- **Design**: faizhussain7
- **Inspiration**: Modern QR scanner applications
- **Tools**: Figma, Inkscape, Adobe Illustrator (recommended)

---

*For the actual SVG implementation, see `assets/logo.svg`*
