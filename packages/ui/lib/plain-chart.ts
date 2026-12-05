import type { PlainPoint } from '#ui/types/interfaces/chart-surface'

const rounded = (value: number): number => Math.round(value * 100) / 100

const slopesOf = (points: PlainPoint[]): number[] => {
  const count = points.length
  const secants: number[] = []
  for (let i = 0; i < count - 1; i += 1) {
    const from = points[i]
    const to = points[i + 1]
    const run = from && to ? to.x - from.x : 0
    secants.push(from && to && run !== 0 ? (to.y - from.y) / run : 0)
  }
  const slopes: number[] = []
  for (let i = 0; i < count; i += 1) {
    const before = secants[i - 1]
    const after = secants[i]
    if (before === undefined) slopes.push(after ?? 0)
    else if (after === undefined) slopes.push(before)
    else slopes.push(before * after <= 0 ? 0 : (before + after) / 2)
  }
  for (let i = 0; i < count - 1; i += 1) {
    const secant = secants[i] ?? 0
    if (secant === 0) {
      slopes[i] = 0
      slopes[i + 1] = 0
      continue
    }
    const a = (slopes[i] ?? 0) / secant
    const b = (slopes[i + 1] ?? 0) / secant
    const reach = a * a + b * b
    if (reach <= 9) continue
    const scale = 3 / Math.sqrt(reach)
    slopes[i] = scale * a * secant
    slopes[i + 1] = scale * b * secant
  }
  return slopes
}

const curveThrough = (points: PlainPoint[]): string => {
  const slopes = slopesOf(points)
  const parts: string[] = []
  for (let i = 0; i < points.length - 1; i += 1) {
    const from = points[i]
    const to = points[i + 1]
    if (!from || !to) continue
    const third = (to.x - from.x) / 3
    parts.push(
      `C${rounded(from.x + third)},${rounded(from.y + (slopes[i] ?? 0) * third)} ${rounded(to.x - third)},${rounded(to.y - (slopes[i + 1] ?? 0) * third)} ${rounded(to.x)},${rounded(to.y)}`,
    )
  }
  return parts.join(' ')
}

export const plainLinePath = (points: PlainPoint[]): string => {
  const first = points[0]
  if (!first) return ''
  return `M${rounded(first.x)},${rounded(first.y)} ${curveThrough(points)}`
}

export const plainAreaPath = (top: PlainPoint[], floor: PlainPoint[]): string => {
  const back = [...floor].reverse()
  const turn = back[0]
  if (!turn || top.length === 0) return ''
  return `${plainLinePath(top)} L${rounded(turn.x)},${rounded(turn.y)} ${curveThrough(back)} Z`
}
