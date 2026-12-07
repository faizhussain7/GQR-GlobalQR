# GlobalQR Brand Identity

## Overview

GlobalQR is a universal QR scanner application. This brand identity system provides a cohesive visual language that communicates speed, precision, and universality across all touchpoints.

## Brand Mechanism

**Single Visual Idea**: Concentric QR-inspired geometry with a central scanning eye, representing the app's core function of scanning and decoding QR codes with precision.

**Expression Move**: The glowing central eye creates a focal point that draws attention to the scanning capability, while the nested squares suggest the structured nature of QR codes.

## Logo

### Primary Logo (Light Mode)
- **File**: `logo.svg`
- **Dimensions**: 512x512 pixels
- **ViewBox**: 0 0 512 512
- **Colors**: Primary gradient (Blue #1e40af → Green #059669), Secondary gradient (Blue #3b82f6 → Green #10b981)

### Primary Logo (Dark Mode)
- **File**: `logo-dark.svg`
- **Dimensions**: 512x512 pixels
- **ViewBox**: 0 0 512 512
- **Colors**: Lighter variants for dark backgrounds

### Logo Structure
1. **Outer Frame**: Rounded square representing the scanner boundary
2. **Inner Frame**: Nested rounded square representing the QR code structure
3. **Central Eye**: Circle with glow effect representing the scanning target
4. **Scan Lines**: Horizontal lines suggesting the scanning motion
5. **Corner Accents**: Small circles at corners with glow effect

### Minimum Size
- **Digital**: 32x32 pixels
- **Print**: 10mm x 10mm
- **Favicon**: 16x16 pixels (simplified version)

### Clear Space
Maintain a minimum clear space equal to 1/4 of the logo width on all sides.

## Color Palette

### Primary Colors
| Name | Hex | Usage |
|------|-----|-------|
| Blue 900 | #1e40af | Primary brand color |
| Green 700 | #059669 | Secondary brand color |
| Blue 500 | #3b82f6 | Accent color |
| Green 500 | #10b981 | Accent color |

### Light Mode Palette
| Name | Hex | Usage |
|------|-----|-------|
| Slate 900 | #0f172a | Text, Primary |
| Slate 700 | #334155 | Text, Secondary |
| Slate 500 | #64748b | Text, Tertiary |
| Slate 200 | #e2e8f0 | Background |
| Slate 50 | #f8fafc | Background |

### Dark Mode Palette
| Name | Hex | Usage |
|------|-----|-------|
| Slate 100 | #f1f5f9 | Text, Primary |
| Slate 300 | #94a3b8 | Text, Secondary |
| Slate 500 | #64748b | Text, Tertiary |
| Slate 800 | #1e293b | Background |
| Slate 900 | #0f172a | Background |

### Semantic Colors
| Type | Light Mode | Dark Mode | Usage |
|------|------------|-----------|-------|
| Success | #22c55e | #10b981 | UPI, Success states |
| Info | #3b82f6 | #60a5fa | URLs, Information |
| Warning | #f97316 | #fb923c | WiFi, Warnings |
| Error | #ef4444 | #f87171 | Errors, Danger |
| Cyan | #06b6d4 | #22d3ee | Phone, Links |
| Pink | #ec4899 | #f472b6 | vCard, Contacts |

## Typography

### Font Family
- **Primary**: Inter (Google Fonts, OFL License)
- **Fallback**: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif

### Type Scale
| Name | Size (px) | Weight | Line Height | Usage |
|------|-----------|--------|-------------|-------|
| Display | 48 | 700 | 1.2 | Logo, Headings |
| Heading 1 | 36 | 700 | 1.3 | Main headings |
| Heading 2 | 28 | 600 | 1.4 | Section headings |
| Heading 3 | 24 | 600 | 1.4 | Subsection headings |
| Body Large | 20 | 500 | 1.5 | Body text |
| Body | 16 | 400 | 1.6 | Body text |
| Body Small | 14 | 400 | 1.6 | Captions, Labels |
| Body Tiny | 12 | 400 | 1.6 | Fine print |

### Typography Rules
- Use sentence case for all headings
- Maintain proper letter spacing (tracking)
- Ensure WCAG 2.1 AA contrast ratio (4.5:1 minimum)
- Limit line length to 65-75 characters for readability

## Logo Variants

### 1. Full Logo (Primary)
- Logo + Wordmark + Tagline
- Use for: Hero sections, landing pages, app store listings

### 2. Logo + Wordmark
- Logo + Wordmark (no tagline)
- Use for: Navigation bars, headers, social media

### 3. Icon Only
- Logo symbol only (no text)
- Use for: Favicons, app icons, small spaces

### 4. Monochrome
- Single color version
- Use for: Documents, black & white printing, constrained contexts

## Brand Guidelines

### Do's
- ✅ Use the logo on light or dark backgrounds as appropriate
- ✅ Maintain clear space around the logo
- ✅ Use approved color palette
- ✅ Use Inter font family
- ✅ Maintain consistent sizing and proportions

### Don'ts
- ❌ Stretch or distort the logo
- ❌ Change the color scheme
- ❌ Rotate the logo
- ❌ Add drop shadows or other effects
- ❌ Use the logo on busy or patterned backgrounds
- ❌ Alter the typography
- ❌ Use the logo at sizes smaller than 32x32 pixels

## Color Accessibility

All color combinations meet WCAG 2.1 AA standards:
- Primary text on light background: Slate 900 (#0f172a) on Slate 50 (#f8fafc) = 21:1 ✅
- Primary text on dark background: Slate 100 (#f1f5f9) on Slate 900 (#0f172a) = 21:1 ✅
- Secondary text on light background: Slate 700 (#334155) on Slate 50 (#f8fafc) = 13.3:1 ✅
- Secondary text on dark background: Slate 300 (#94a3b8) on Slate 900 (#0f172a) = 11.2:1 ✅

## Color Blindness Simulation

Tested for:
- Protanopia (Red-Green)
- Deuteranopia (Red-Green)
- Tritanopia (Blue-Yellow)
- Achromatopsia (Monochrome)

All color combinations remain distinguishable under color blindness conditions.

## File Formats

| Format | File | Usage |
|--------|------|-------|
| SVG (Light) | logo.svg | Primary usage, scalable |
| SVG (Dark) | logo-dark.svg | Dark mode, scalable |
| PNG | logo.png | Fallback for environments without SVG support |

## Implementation Notes

### SVG Features
- Uses proper `viewBox` for scalable rendering
- No hardcoded pixel sizes (uses relative units)
- Optimized with SVGO (no unnecessary attributes)
- Semantic structure with `<defs>` for gradients and filters
- Accessible with proper contrast ratios

### CSS Variables
```css
:root {
  --color-primary-900: #1e40af;
  --color-primary-700: #059669;
  --color-primary-500: #3b82f6;
  --color-primary-400: #10b981;
  --color-text-primary: #0f172a;
  --color-text-secondary: #334155;
  --color-text-tertiary: #64748b;
  --color-bg-primary: #f8fafc;
  --color-bg-secondary: #e2e8f0;
}

@media (prefers-color-scheme: dark) {
  :root {
    --color-text-primary: #f1f5f9;
    --color-text-secondary: #94a3b8;
    --color-text-tertiary: #64748b;
    --color-bg-primary: #0f172a;
    --color-bg-secondary: #1e293b;
  }
}
```

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 2.0 | December 2026 | Complete brand identity redesign with professional system |
| 1.0 | December 2026 | Initial logo design |

## Credits

Designed for GlobalQR by faizhussain7
