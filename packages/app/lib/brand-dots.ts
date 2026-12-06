import {
  BRAND_DOTS_CORE,
  BRAND_DOTS_FRAME_DELAY,
  BRAND_DOTS_INSET,
  BRAND_DOTS_LEVELS,
  BRAND_DOTS_PITCH,
  BRAND_DOTS_REST_DELAY,
  BRAND_DOTS_SCALE,
  BRAND_DOTS_SIZE,
  BRAND_DOTS_SWEEP_FRAMES,
  BRAND_DOTS_TILT,
  BRAND_DOTS_WAVE,
} from '@/constants/scripts'
import type { BrandDotsLook, GifFrame } from '@/types/interfaces/gif'
import { encodeGif } from '@/lib/gif-encoder'

export const brandDotsGif = (look: BrandDotsLook, width: number, height: number): Uint8Array => {
  const imageWidth = width * BRAND_DOTS_SCALE
  const imageHeight = height * BRAND_DOTS_SCALE
  const cols = Math.floor(imageWidth / BRAND_DOTS_PITCH)
  const rows = Math.floor(imageHeight / BRAND_DOTS_PITCH)
  const startX = Math.floor((imageWidth - cols * BRAND_DOTS_PITCH) / 2) + BRAND_DOTS_INSET
  const startY = Math.floor((imageHeight - rows * BRAND_DOTS_PITCH) / 2) + BRAND_DOTS_INSET

  const levelAt = (col: number, row: number, frame: number): number => {
    const wave =
      -BRAND_DOTS_WAVE + (frame / (BRAND_DOTS_SWEEP_FRAMES - 1)) * (1 + 2 * BRAND_DOTS_WAVE)
    const along =
      ((col + 0.5) / cols) * (1 - BRAND_DOTS_TILT) + ((row + 0.5) / rows) * BRAND_DOTS_TILT
    const distance = Math.abs(along - wave)
    if (distance < BRAND_DOTS_WAVE * BRAND_DOTS_CORE) return BRAND_DOTS_LEVELS.BLUE
    return distance < BRAND_DOTS_WAVE ? BRAND_DOTS_LEVELS.SOFT : BRAND_DOTS_LEVELS.DOT
  }

  const paintDot = (
    pixels: Uint8Array,
    stride: number,
    x: number,
    y: number,
    level: number,
  ): void => {
    for (let dy = 0; dy < BRAND_DOTS_SIZE; dy++) {
      pixels.fill(level, (y + dy) * stride + x, (y + dy) * stride + x + BRAND_DOTS_SIZE)
    }
  }

  const first = new Uint8Array(imageWidth * imageHeight)
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      paintDot(
        first,
        imageWidth,
        startX + col * BRAND_DOTS_PITCH,
        startY + row * BRAND_DOTS_PITCH,
        BRAND_DOTS_LEVELS.DOT,
      )
    }
  }
  const frames: GifFrame[] = [
    {
      left: 0,
      top: 0,
      width: imageWidth,
      height: imageHeight,
      pixels: first,
      delay: BRAND_DOTS_REST_DELAY,
    },
  ]

  let shown = Array.from({ length: cols * rows }, (): number => BRAND_DOTS_LEVELS.DOT)
  for (let frame = 0; frame < BRAND_DOTS_SWEEP_FRAMES; frame++) {
    const next = shown.map((_, index) => levelAt(index % cols, Math.floor(index / cols), frame))
    const changed = next.flatMap((level, index) => (level === shown[index] ? [] : [index]))
    shown = next
    const last = frames.at(-1)
    if (changed.length === 0) {
      if (last) last.delay += BRAND_DOTS_FRAME_DELAY
      continue
    }
    const colsOf = changed.map((index) => index % cols)
    const rowsOf = changed.map((index) => Math.floor(index / cols))
    const left = startX + Math.min(...colsOf) * BRAND_DOTS_PITCH
    const top = startY + Math.min(...rowsOf) * BRAND_DOTS_PITCH
    const right = startX + Math.max(...colsOf) * BRAND_DOTS_PITCH + BRAND_DOTS_SIZE
    const bottom = startY + Math.max(...rowsOf) * BRAND_DOTS_PITCH + BRAND_DOTS_SIZE
    const pixels = new Uint8Array((right - left) * (bottom - top))
    for (const index of changed) {
      const x = startX + (index % cols) * BRAND_DOTS_PITCH - left
      const y = startY + Math.floor(index / cols) * BRAND_DOTS_PITCH - top
      paintDot(pixels, right - left, x, y, next[index] ?? BRAND_DOTS_LEVELS.DOT)
    }
    frames.push({
      left,
      top,
      width: right - left,
      height: bottom - top,
      pixels,
      delay: BRAND_DOTS_FRAME_DELAY,
    })
  }

  return encodeGif({
    width: imageWidth,
    height: imageHeight,
    palette: look.palette,
    transparent: BRAND_DOTS_LEVELS.CLEAR,
    frames,
  })
}
