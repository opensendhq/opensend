import {
  PIXEL_HASH_COL,
  PIXEL_HASH_MIX,
  PIXEL_HASH_RANGE,
  PIXEL_HASH_ROW,
  PIXEL_HASH_SEED,
} from '#ui/constants/pixel'

export const clampUnit = (value: number) => (value < 0 ? 0 : value > 1 ? 1 : value)

export const easeUnit = (value: number) => value * value * (3 - 2 * value)

export const pixelHash = (col: number, row: number, seed: number) => {
  const mixed =
    Math.imul(col, PIXEL_HASH_COL) ^
    Math.imul(row, PIXEL_HASH_ROW) ^
    Math.imul(seed, PIXEL_HASH_SEED)
  const stirred = Math.imul(mixed ^ (mixed >>> 13), PIXEL_HASH_MIX)
  return ((stirred ^ (stirred >>> 16)) >>> 0) / PIXEL_HASH_RANGE
}

export const pixelCloud = (x: number, y: number, seed: number) => {
  const col = Math.floor(x)
  const row = Math.floor(y)
  const alongX = easeUnit(x - col)
  const alongY = easeUnit(y - row)
  const topLeft = pixelHash(col, row, seed)
  const topRight = pixelHash(col + 1, row, seed)
  const bottomLeft = pixelHash(col, row + 1, seed)
  const bottomRight = pixelHash(col + 1, row + 1, seed)
  const top = topLeft + (topRight - topLeft) * alongX
  const bottom = bottomLeft + (bottomRight - bottomLeft) * alongX
  return top + (bottom - top) * alongY
}
