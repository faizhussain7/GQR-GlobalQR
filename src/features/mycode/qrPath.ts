import { create } from 'qrcode'

export const SHAPES = ['liquid', 'dots', 'square'] as const
export type Shape = (typeof SHAPES)[number]

const RINGS = 5

function roundRect(x: number, y: number, size: number, [a, b, c, d]: number[]) {
  return (
    `M${x + a} ${y}h${size - a - b}a${b} ${b} 0 0 1 ${b} ${b}v${size - b - c}a${c} ${c} 0 0 1 ${-c} ${c}` +
    `h${-(size - c - d)}a${d} ${d} 0 0 1 ${-d} ${-d}v${-(size - d - a)}a${a} ${a} 0 0 1 ${a} ${-a}z`
  )
}

const square = (x: number, y: number, size: number, radius: number) =>
  roundRect(x, y, size, [radius, radius, radius, radius])

export function qrPaths(value: string, shape: Shape) {
  const { size, data } = create(value, { errorCorrectionLevel: 'Q' }).modules
  const inFinder = (row: number, col: number) =>
    (row < 7 && (col < 7 || col >= size - 7)) || (row >= size - 7 && col < 7)
  const dark = (row: number, col: number) =>
    row >= 0 && col >= 0 && row < size && col < size && !inFinder(row, col) && Boolean(data[row * size + col])
  const rings: string[] = Array.from({ length: RINGS }, () => '')
  const middle = (size - 1) / 2

  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (!dark(row, col)) continue
      const ring = Math.min(RINGS - 1, Math.floor((Math.hypot(row - middle, col - middle) / (middle * 1.42)) * RINGS))
      if (shape === 'square') {
        rings[ring] += `M${col} ${row}h1.02v1.02h-1.02z`
      } else if (shape === 'dots') {
        rings[ring] += square(col + 0.04, row + 0.04, 0.92, 0.46)
      } else {
        const up = dark(row - 1, col)
        const down = dark(row + 1, col)
        const left = dark(row, col - 1)
        const right = dark(row, col + 1)
        const corner = (a: boolean, b: boolean) => (a || b ? 0 : 0.5)
        rings[ring] += roundRect(col, row, 1.02, [corner(up, left), corner(up, right), corner(down, right), corner(down, left)])
      }
    }
  }

  const soft = shape === 'square' ? 0 : 1
  const eyes = [
    [0, 0],
    [size - 7, 0],
    [0, size - 7],
  ]
  const frames = eyes.map(([x, y]) => square(x, y, 7, 2.2 * soft) + square(x + 1, y + 1, 5, 1.4 * soft)).join('')
  const pupils = eyes.map(([x, y]) => square(x + 2, y + 2, 3, 1 * soft)).join('')

  return { size, rings, frames, pupils }
}
