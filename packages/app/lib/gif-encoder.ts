import {
  GIF_APPLICATION,
  GIF_BLOCK_MAX,
  GIF_BYTE_BITS,
  GIF_BYTE_MASK,
  GIF_CHANNELS,
  GIF_CODE_LIMIT,
  GIF_CONTROL_SIZE,
  GIF_DISPOSAL_KEEP,
  GIF_DISPOSAL_SHIFT,
  GIF_EXTENSION,
  GIF_GLOBAL_TABLE,
  GIF_GRAPHIC_CONTROL,
  GIF_IMAGE_SEPARATOR,
  GIF_LOOP_FOREVER,
  GIF_LOOP_ID,
  GIF_LOOP_NAME,
  GIF_LOOP_SIZE,
  GIF_MIN_CODE_SIZE,
  GIF_RESOLUTION_SHIFT,
  GIF_SIGNATURE,
  GIF_TERMINATOR,
  GIF_TRAILER,
  GIF_TRANSPARENT_FLAG,
} from '@/constants/gif'
import type { GifImage } from '@/types/interfaces/gif'

const append = (target: number[], source: ArrayLike<number>): void => {
  for (let index = 0; index < source.length; index++) target.push(source[index] ?? 0)
}

const word = (value: number): number[] => [
  value & GIF_BYTE_MASK,
  (value >> GIF_BYTE_BITS) & GIF_BYTE_MASK,
]

const ascii = (text: string): number[] => Array.from(text, (letter) => letter.charCodeAt(0))

const tableBits = (colours: number): number => {
  let bits = 1
  while (1 << bits < colours) bits += 1
  return bits
}

const compressed = (pixels: Uint8Array, minCodeSize: number): number[] => {
  const clear = 1 << minCodeSize
  const end = clear + 1
  const out: number[] = []
  let table = new Map<number, number>()
  let next = end + 1
  let size = minCodeSize + 1
  let buffer = 0
  let filled = 0

  const emit = (code: number): void => {
    buffer |= code << filled
    filled += size
    while (filled >= GIF_BYTE_BITS) {
      out.push(buffer & GIF_BYTE_MASK)
      buffer >>>= GIF_BYTE_BITS
      filled -= GIF_BYTE_BITS
    }
  }

  emit(clear)
  let prefix = pixels[0] ?? 0
  for (let index = 1; index < pixels.length; index++) {
    const pixel = pixels[index] ?? 0
    const key = (prefix << GIF_BYTE_BITS) | pixel
    const known = table.get(key)
    if (known !== undefined) {
      prefix = known
      continue
    }
    emit(prefix)
    if (next === GIF_CODE_LIMIT) {
      emit(clear)
      table = new Map<number, number>()
      next = end + 1
      size = minCodeSize + 1
    } else {
      if (next >= 1 << size) size += 1
      table.set(key, next)
      next += 1
    }
    prefix = pixel
  }
  emit(prefix)
  emit(end)
  if (filled > 0) out.push(buffer & GIF_BYTE_MASK)
  return out
}

const blocked = (bytes: number[]): number[] => {
  const out: number[] = []
  for (let start = 0; start < bytes.length; start += GIF_BLOCK_MAX) {
    const chunk = bytes.slice(start, start + GIF_BLOCK_MAX)
    out.push(chunk.length)
    append(out, chunk)
  }
  out.push(GIF_TERMINATOR)
  return out
}

export const encodeGif = (image: GifImage): Uint8Array => {
  const bits = tableBits(image.palette.length)
  const minCodeSize = Math.max(GIF_MIN_CODE_SIZE, bits)
  const bytes: number[] = ascii(GIF_SIGNATURE)

  append(bytes, word(image.width))
  append(bytes, word(image.height))
  bytes.push(GIF_GLOBAL_TABLE | ((bits - 1) << GIF_RESOLUTION_SHIFT) | (bits - 1))
  bytes.push(image.transparent, GIF_TERMINATOR)
  for (let index = 0; index < 1 << bits; index++) {
    const colour = image.palette[index] ?? image.palette[0] ?? []
    for (let channel = 0; channel < GIF_CHANNELS; channel++) bytes.push(colour[channel] ?? 0)
  }

  bytes.push(GIF_EXTENSION, GIF_APPLICATION, GIF_LOOP_NAME.length)
  append(bytes, ascii(GIF_LOOP_NAME))
  bytes.push(GIF_LOOP_SIZE, GIF_LOOP_ID)
  append(bytes, word(GIF_LOOP_FOREVER))
  bytes.push(GIF_TERMINATOR)

  for (const frame of image.frames) {
    bytes.push(GIF_EXTENSION, GIF_GRAPHIC_CONTROL, GIF_CONTROL_SIZE)
    bytes.push((GIF_DISPOSAL_KEEP << GIF_DISPOSAL_SHIFT) | GIF_TRANSPARENT_FLAG)
    append(bytes, word(frame.delay))
    bytes.push(image.transparent, GIF_TERMINATOR, GIF_IMAGE_SEPARATOR)
    append(bytes, word(frame.left))
    append(bytes, word(frame.top))
    append(bytes, word(frame.width))
    append(bytes, word(frame.height))
    bytes.push(GIF_TERMINATOR, minCodeSize)
    append(bytes, blocked(compressed(frame.pixels, minCodeSize)))
  }

  bytes.push(GIF_TRAILER)
  return Uint8Array.from(bytes)
}
