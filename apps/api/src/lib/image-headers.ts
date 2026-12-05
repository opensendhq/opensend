import { ALWAYS_ALPHA_CONTAINERS, EXIF_LITTLE_ENDIAN, EXIF_ORIENTATION_MAX, EXIF_ORIENTATION_TAG, EXIF_SEGMENT_HEADER, EXIF_UPRIGHT, GIF_APPLICATION_LABEL, GIF_COLOUR_TABLE_FLAG, GIF_COLOUR_TABLE_SIZE_MASK, GIF_EXTENSION_INTRODUCER, GIF_GRAPHIC_CONTROL_LABEL, GIF_IMAGE_SEPARATOR, GIF_LOOP_EXTENSIONS, GIF_MAGIC, HEIF_BRANDS, HEIF_FTYP_BOX, JPEG_APP1_MARKER, JPEG_FRAME_MARKERS, JPEG_MARKER_PREFIX, JPEG_SCAN_MARKER, JPEG_STANDALONE_MARKERS, PNG_ALPHA_COLOR_TYPES, PNG_MAGIC, PNG_PIXEL_DATA_CHUNKS, PNG_TRANSPARENCY_CHUNK, SVG_ROOT_PATTERN, SVG_SNIFF_BYTES, WEBP_ALPHA_FLAG, WEBP_ANIMATION_FLAG, WEBP_DIMENSION_MASK, WEBP_EXTENDED_CHUNK, WEBP_FORM, WEBP_LOSSLESS_CHUNK, WEBP_LOSSLESS_SIGNATURE, WEBP_LOSSY_CHUNK, WEBP_RIFF } from '#api/constants/media'
import { IMAGE_CONTAINERS } from '#api/constants/images'
import type { ImageContainer } from '#api/types/types/images'
import type { GifScan } from '#api/types/interfaces/images'
import type { ImageFrame } from '#api/types/interfaces/media'

const latin1 = (bytes: Uint8Array, start: number, length: number): string =>
  start + length > bytes.byteLength
    ? ''
    : String.fromCharCode(...bytes.subarray(start, start + length))

const uint16BigEndian = (bytes: Uint8Array, at: number): number =>
  ((bytes[at] ?? 0) << 8) | (bytes[at + 1] ?? 0)

const uint32BigEndian = (bytes: Uint8Array, at: number): number =>
  (((bytes[at] ?? 0) << 24) >>> 0) +
  (((bytes[at + 1] ?? 0) << 16) | ((bytes[at + 2] ?? 0) << 8) | (bytes[at + 3] ?? 0))

const uint16LittleEndian = (bytes: Uint8Array, at: number): number =>
  (bytes[at] ?? 0) | ((bytes[at + 1] ?? 0) << 8)

const uint24LittleEndian = (bytes: Uint8Array, at: number): number =>
  uint16LittleEndian(bytes, at) | ((bytes[at + 2] ?? 0) << 16)

const uint32LittleEndian = (bytes: Uint8Array, at: number): number =>
  (uint24LittleEndian(bytes, at) | ((bytes[at + 3] ?? 0) << 24)) >>> 0

const isPng = (bytes: Uint8Array): boolean => latin1(bytes, 0, 4) === PNG_MAGIC

const webpChunk = (bytes: Uint8Array): string | null =>
  latin1(bytes, 0, 4) === WEBP_RIFF && latin1(bytes, 8, 4) === WEBP_FORM
    ? latin1(bytes, 12, 4)
    : null

const pngHasAlpha = (bytes: Uint8Array): boolean => {
  if (!isPng(bytes)) return false
  if (PNG_ALPHA_COLOR_TYPES.has(bytes[25] ?? -1)) return true
  let offset = 8
  while (offset + 8 <= bytes.byteLength) {
    const type = latin1(bytes, offset + 4, 4)
    if (type === PNG_TRANSPARENCY_CHUNK) return true
    if (PNG_PIXEL_DATA_CHUNKS.has(type)) return false
    offset += 12 + uint32BigEndian(bytes, offset)
  }
  return false
}

export const isAnimatedWebp = (bytes: Uint8Array): boolean =>
  webpChunk(bytes) === WEBP_EXTENDED_CHUNK && ((bytes[20] ?? 0) & WEBP_ANIMATION_FLAG) !== 0

const webpHasAlpha = (bytes: Uint8Array): boolean => {
  const chunk = webpChunk(bytes)
  if (chunk === WEBP_EXTENDED_CHUNK) return ((bytes[20] ?? 0) & WEBP_ALPHA_FLAG) !== 0
  if (chunk === WEBP_LOSSLESS_CHUNK) return (((bytes[24] ?? 0) >> 4) & 1) === 1
  return false
}

const skipSubBlocks = (bytes: Uint8Array, start: number): number => {
  let offset = start
  while (offset < bytes.byteLength && bytes[offset] !== 0) offset += 1 + (bytes[offset] ?? 0)
  return offset + 1
}

const colourTableBytes = (packed: number): number =>
  packed & GIF_COLOUR_TABLE_FLAG ? 3 * 2 ** ((packed & GIF_COLOUR_TABLE_SIZE_MASK) + 1) : 0

const gifHasAlpha = (bytes: Uint8Array): boolean => {
  if (latin1(bytes, 0, 4) !== GIF_MAGIC) return false
  let offset = 13 + colourTableBytes(bytes[10] ?? 0)
  while (offset < bytes.byteLength) {
    const introducer = bytes[offset]
    if (introducer === GIF_EXTENSION_INTRODUCER) {
      const label = bytes[offset + 1]
      if (label === GIF_GRAPHIC_CONTROL_LABEL && ((bytes[offset + 3] ?? 0) & 1) === 1) return true
      offset = skipSubBlocks(bytes, offset + 2)
    } else if (introducer === GIF_IMAGE_SEPARATOR) {
      offset = skipSubBlocks(bytes, offset + 11 + colourTableBytes(bytes[offset + 9] ?? 0))
    } else {
      return false
    }
  }
  return false
}

export const hasAlphaChannel = (bytes: Uint8Array, container: ImageContainer): boolean => {
  if (ALWAYS_ALPHA_CONTAINERS.has(container)) return true
  if (container === IMAGE_CONTAINERS.PNG) return pngHasAlpha(bytes)
  if (container === IMAGE_CONTAINERS.WEBP) return webpHasAlpha(bytes)
  if (container === IMAGE_CONTAINERS.GIF) return gifHasAlpha(bytes)
  return false
}

export const looksLikeSvg = (bytes: Uint8Array): boolean => {
  const head = new TextDecoder().decode(bytes.subarray(0, SVG_SNIFF_BYTES)).trimStart()
  return head.startsWith('<') && SVG_ROOT_PATTERN.test(head)
}

const frameOf = (width: number, height: number): ImageFrame | null =>
  width > 0 && height > 0 ? { width, height } : null

const pngFrame = (bytes: Uint8Array): ImageFrame | null =>
  isPng(bytes) ? frameOf(uint32BigEndian(bytes, 16), uint32BigEndian(bytes, 20)) : null

const webpFrame = (bytes: Uint8Array): ImageFrame | null => {
  const chunk = webpChunk(bytes)
  if (chunk === WEBP_EXTENDED_CHUNK) {
    return frameOf(uint24LittleEndian(bytes, 24) + 1, uint24LittleEndian(bytes, 27) + 1)
  }
  if (chunk === WEBP_LOSSLESS_CHUNK && bytes[20] === WEBP_LOSSLESS_SIGNATURE) {
    const bits = uint32LittleEndian(bytes, 21)
    return frameOf((bits & WEBP_DIMENSION_MASK) + 1, ((bits >>> 14) & WEBP_DIMENSION_MASK) + 1)
  }
  if (chunk === WEBP_LOSSY_CHUNK) {
    return frameOf(
      uint16LittleEndian(bytes, 26) & WEBP_DIMENSION_MASK,
      uint16LittleEndian(bytes, 28) & WEBP_DIMENSION_MASK,
    )
  }
  return null
}

const jpegFrame = (bytes: Uint8Array): ImageFrame | null => {
  if (bytes[0] !== JPEG_MARKER_PREFIX || bytes[1] !== 0xd8) return null
  let offset = 2
  while (offset + 3 < bytes.byteLength) {
    if (bytes[offset] !== JPEG_MARKER_PREFIX) return null
    const marker = bytes[offset + 1] ?? 0
    if (marker === JPEG_MARKER_PREFIX) {
      offset += 1
      continue
    }
    if (JPEG_FRAME_MARKERS.has(marker)) {
      return frameOf(uint16BigEndian(bytes, offset + 7), uint16BigEndian(bytes, offset + 5))
    }
    offset += JPEG_STANDALONE_MARKERS.has(marker) ? 2 : 2 + uint16BigEndian(bytes, offset + 2)
  }
  return null
}

const gifFrame = (bytes: Uint8Array): ImageFrame | null =>
  latin1(bytes, 0, 4) === GIF_MAGIC
    ? frameOf(uint16LittleEndian(bytes, 6), uint16LittleEndian(bytes, 8))
    : null

export const encodedFrame = (bytes: Uint8Array): ImageFrame | null =>
  pngFrame(bytes) ?? webpFrame(bytes) ?? jpegFrame(bytes) ?? gifFrame(bytes)

export const rasterContainer = (bytes: Uint8Array): ImageContainer | null => {
  if (isPng(bytes)) return IMAGE_CONTAINERS.PNG
  if (webpChunk(bytes)) return IMAGE_CONTAINERS.WEBP
  if (bytes[0] === JPEG_MARKER_PREFIX && bytes[1] === 0xd8) return IMAGE_CONTAINERS.JPEG
  if (latin1(bytes, 0, 4) === GIF_MAGIC) return IMAGE_CONTAINERS.GIF
  return null
}

const isLoopExtension = (bytes: Uint8Array, offset: number): boolean =>
  bytes[offset + 1] === GIF_APPLICATION_LABEL && GIF_LOOP_EXTENSIONS.has(latin1(bytes, offset + 3, 11))

const gifImageExtent = (bytes: Uint8Array, offset: number): ImageFrame => ({
  width: uint16LittleEndian(bytes, offset + 1) + uint16LittleEndian(bytes, offset + 5),
  height: uint16LittleEndian(bytes, offset + 3) + uint16LittleEndian(bytes, offset + 7),
})

const gifScan = (bytes: Uint8Array): GifScan => {
  let offset = 13 + colourTableBytes(bytes[10] ?? 0)
  let first: ImageFrame | null = null
  let frames = 0
  let looping = false
  while (offset < bytes.byteLength && frames < 2) {
    const introducer = bytes[offset]
    if (introducer === GIF_EXTENSION_INTRODUCER) {
      looping = looping || isLoopExtension(bytes, offset)
      offset = skipSubBlocks(bytes, offset + 2)
    } else if (introducer === GIF_IMAGE_SEPARATOR) {
      frames += 1
      first = first ?? gifImageExtent(bytes, offset)
      offset = skipSubBlocks(bytes, offset + 11 + colourTableBytes(bytes[offset + 9] ?? 0))
    } else {
      break
    }
  }
  return { first, animated: looping || frames > 1 }
}

export const gifImageFrame = (bytes: Uint8Array): ImageFrame | null => {
  if (latin1(bytes, 0, 4) !== GIF_MAGIC) return null
  const { first } = gifScan(bytes)
  return frameOf(
    Math.max(uint16LittleEndian(bytes, 6), first?.width ?? 0),
    Math.max(uint16LittleEndian(bytes, 8), first?.height ?? 0),
  )
}

export const isAnimatedGif = (bytes: Uint8Array): boolean =>
  latin1(bytes, 0, 4) === GIF_MAGIC && gifScan(bytes).animated

const exifOrientation = (bytes: Uint8Array, start: number, end: number): number => {
  if (latin1(bytes, start, EXIF_SEGMENT_HEADER.length) !== EXIF_SEGMENT_HEADER) return EXIF_UPRIGHT
  const tiff = start + EXIF_SEGMENT_HEADER.length
  const little = latin1(bytes, tiff, 2) === EXIF_LITTLE_ENDIAN
  const short = (at: number) => (little ? uint16LittleEndian(bytes, at) : uint16BigEndian(bytes, at))
  const long = (at: number) => (little ? uint32LittleEndian(bytes, at) : uint32BigEndian(bytes, at))
  const directory = tiff + long(tiff + 4)
  const entries = short(directory)
  for (let index = 0; index < entries; index += 1) {
    const entry = directory + 2 + index * 12
    if (entry + 12 > end) return EXIF_UPRIGHT
    if (short(entry) !== EXIF_ORIENTATION_TAG) continue
    const value = short(entry + 8)
    return value >= EXIF_UPRIGHT && value <= EXIF_ORIENTATION_MAX ? value : EXIF_UPRIGHT
  }
  return EXIF_UPRIGHT
}

export const jpegOrientation = (bytes: Uint8Array): number => {
  if (bytes[0] !== JPEG_MARKER_PREFIX || bytes[1] !== 0xd8) return EXIF_UPRIGHT
  let offset = 2
  while (offset + 3 < bytes.byteLength) {
    if (bytes[offset] !== JPEG_MARKER_PREFIX) return EXIF_UPRIGHT
    const marker = bytes[offset + 1] ?? 0
    if (marker === JPEG_MARKER_PREFIX) {
      offset += 1
      continue
    }
    if (marker === JPEG_SCAN_MARKER) return EXIF_UPRIGHT
    if (JPEG_STANDALONE_MARKERS.has(marker)) {
      offset += 2
      continue
    }
    const length = uint16BigEndian(bytes, offset + 2)
    if (marker === JPEG_APP1_MARKER) {
      const orientation = exifOrientation(bytes, offset + 4, offset + 2 + length)
      if (orientation !== EXIF_UPRIGHT) return orientation
    }
    offset += 2 + length
  }
  return EXIF_UPRIGHT
}

export const isHeifImage = (bytes: Uint8Array): boolean =>
  latin1(bytes, 4, 4) === HEIF_FTYP_BOX && HEIF_BRANDS.has(latin1(bytes, 8, 4))
