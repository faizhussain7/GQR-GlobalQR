# GlobalQR Logo Design Specification

## Overview

The GlobalQR logo represents a modern, professional QR scanner application with a clean, geometric design that conveys speed, precision, and universality.

## Design Elements

### Color Palette

| Color | Hex Code | Usage |
|-------|----------|-------|
| Primary Blue | #2563eb | Main gradient start |
| Success Green | #10b981 | Main gradient middle |
| Info Cyan | #0891b2 | Main gradient end |
| Light Blue | #3b82f6 | Dark mode gradient start |
| Light Green | #34d399 | Dark mode gradient middle |
| Light Cyan | #06b6d4 | Dark mode gradient end |

### Geometry

- **Canvas**: 256x256 pixels with viewBox="0 0 256 256"
- **Main Shape**: Rounded square (rx="32") representing the QR scanner frame
- **Corner Markers**: Three 40x40 rounded squares (rx="8") at top-left, top-right, and bottom-left
- **Center Pattern**: 24x24 square (rx="4") with 48x48 stroke-only square (rx="8")
- **Scanner Eye**: 32px outer circle with 20px inner filled circle
- **Scan Lines**: Two 24px horizontal lines extending from the center
- **Corner Accents**: Four 6px circles with glow effect

### Typography

- **Font**: Inter (fallback: -apple-system, BlinkMacSystemFont, sans-serif)
- **Size**: 24px
- **Weight**: 700 (Bold)
- **Tracking**: 0.5px letter-spacing
- **Color**: #1f2937 (dark mode: #f1f5f9)

## Logo Variants

### Light Mode (logo.svg)
- Gradient: Blue (#2563eb) → Green (#10b981) → Cyan (#0891b2)
- Background glow: Blue to Green radial gradient
- Text color: #1f2937 (slate-800)

### Dark Mode (logo-dark.svg)
- Gradient: Blue (#3b82f6) → Green (#10b981) → Cyan (#06b6d4)
- Background glow: Light Blue to Light Green radial gradient
- Text color: #f1f5f9 (slate-100)

## Usage Guidelines

### Minimum Size
- **Icon-only**: 32x32 pixels
- **With text**: 128x128 pixels
- **Full logo**: 256x256 pixels (recommended)

### Clear Space
Maintain a minimum clear space of 16 pixels around the logo to ensure visibility and prevent crowding.

### Background Contrast
- Light mode: Use on light backgrounds (#f8fafc or lighter)
- Dark mode: Use on dark backgrounds (#0f172a or darker)
- Ensure WCAG 2.1 AA contrast ratio of at least 4.5:1

### Do Not
- Stretch or distort the logo
- Change the color scheme
- Rotate the logo
- Add drop shadows or other effects
- Use the logo on busy or patterned backgrounds

## File Formats

| Format | File | Usage |
|--------|------|-------|
| SVG (Light) | logo.svg | Primary usage, scalable |
| SVG (Dark) | logo-dark.svg | Dark mode, scalable |
| PNG | logo.png | Fallback for environments without SVG support |

## Implementation Notes

### SVG Features
- Uses `currentColor` where appropriate for theme inheritance
- Proper `viewBox` for scalable rendering
- No hardcoded pixel sizes (uses relative units)
- Optimized with SVGO (no unnecessary attributes)
- Semantic structure with `<defs>` for gradients and filters

### Accessibility
- Logo includes descriptive `<title>` and `<desc>` elements
- Text is selectable and screen-reader accessible
- Colors meet WCAG 2.1 AA contrast requirements
- Logo remains recognizable at small sizes

## Design Rationale

### QR Code Metaphor
The logo incorporates subtle QR code elements:
- Corner markers (three squares)
- Center pattern (square within square)
- Scanner eye (circular target)
- Scan lines (horizontal indicators)

### Modern Aesthetic
- Clean, geometric shapes
- Gradient colors for depth
- Subtle glow effects for premium feel
- Rounded corners for approachability

### Brand Values
- **Speed**: Implied through clean lines and efficient design
- **Precision**: Geometric accuracy and balanced composition
- **Universality**: Works across all platforms and contexts
- **Professionalism**: Clean, polished appearance suitable for enterprise use

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | December 2026 | Initial design |

## Credits

Designed for GlobalQR by faizhussain7
