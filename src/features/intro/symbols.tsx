import QRCode from 'react-native-qrcode-svg'
import Svg, { Rect } from 'react-native-svg'

const INK = '#0B0C0F'

const noise = (seed: number) => {
  const value = Math.sin(seed * 12.9898) * 43758.5453
  return value - Math.floor(value)
}

function Bars({ width, height, seed }: { width: number; height: number; seed: number }) {
  const bars: { x: number; w: number }[] = []
  for (let x = 0, i = 0; x < width - 4; i++) {
    const w = 2 + Math.floor(noise(seed + i) * 3) * 2
    bars.push({ x, w: Math.min(w, width - x) })
    x += w + 2 + Math.floor(noise(seed + i + 50) * 2) * 2
  }
  return bars.map((bar) => <Rect key={bar.x} x={bar.x} y={0} width={bar.w} height={height} fill={INK} />)
}

function Barcode() {
  return (
    <Svg width={176} height={112}>
      <Bars width={176} height={112} seed={3} />
    </Svg>
  )
}

function Pdf417() {
  return (
    <Svg width={184} height={104}>
      {Array.from({ length: 8 }, (_, row) => (
        <Svg key={row} y={row * 13} width={184} height={12}>
          <Rect x={0} width={10} height={12} fill={INK} />
          <Svg x={16} width={150} height={12}>
            <Bars width={150} height={12} seed={row * 31} />
          </Svg>
          <Rect x={172} width={12} height={12} fill={INK} />
        </Svg>
      ))}
    </Svg>
  )
}

function DataMatrix() {
  const size = 14
  const cell = 10
  const filled = (x: number, y: number) =>
    x === 0 || y === size - 1 || (y === 0 && x % 2 === 0) || (x === size - 1 && y % 2 === 1) || noise(x * 17 + y * 5) > 0.55

  return (
    <Svg width={size * cell} height={size * cell}>
      {Array.from({ length: size * size }, (_, i) => {
        const x = i % size
        const y = Math.floor(i / size)
        return filled(x, y) ? <Rect key={i} x={x * cell} y={y * cell} width={cell} height={cell} fill={INK} /> : null
      })}
    </Svg>
  )
}

function Aztec() {
  const size = 19
  const cell = 8
  const middle = (size - 1) / 2

  return (
    <Svg width={size * cell} height={size * cell}>
      {Array.from({ length: size * size }, (_, i) => {
        const x = i % size
        const y = Math.floor(i / size)
        const ring = Math.max(Math.abs(x - middle), Math.abs(y - middle))
        const on = ring <= 4 ? ring % 2 === 0 : noise(i) > 0.5
        return on ? <Rect key={i} x={x * cell} y={y * cell} width={cell} height={cell} fill={INK} /> : null
      })}
    </Svg>
  )
}

export const SAMPLES = [
  { format: 'QR code', result: 'Payment · see who you pay', art: <QRCode value="upi://pay?pa=name@bank" size={148} /> },
  { format: 'EAN-13 barcode', result: 'Product · search it', art: <Barcode /> },
  { format: 'Data Matrix', result: 'Label text · copy it', art: <DataMatrix /> },
  { format: 'PDF417', result: 'Long text · read it', art: <Pdf417 /> },
  { format: 'Aztec', result: 'Ticket code · read it', art: <Aztec /> },
]

export const FORMATS = ['QR', 'Micro QR', 'EAN-13', 'EAN-8', 'UPC-A', 'UPC-E', 'Code 128', 'Data Matrix', 'Aztec', 'PDF417']
