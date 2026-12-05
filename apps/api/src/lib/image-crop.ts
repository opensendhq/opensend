import {
  IMAGE_CONTAINER_MIME_TYPES,
  IMAGE_CONTAINERS,
  IMAGE_CROP_MAX_EDGE,
  IMAGE_CROP_MIN_SOURCE_PX,
  IMAGE_CROP_TOLERANCE,
  IMAGE_INPUT_MAX_BYTES,
  IMAGE_KEEP_ORIGINAL_MAX_BYTES,
  IMAGE_MIME_TYPES,
  IMAGE_PREFLIGHT_PROBLEMS,
  IMAGE_PREVIEW_BOX,
  MAX_IMAGE_PIXELS,
} from '#api/constants/images'
import { normalizeImageMimeType } from '#api/lib/image-values'
import { EXIF_QUARTER_TURNS, EXIF_UPRIGHT } from '#api/constants/media'
import { encodedFrame, gifImageFrame, hasAlphaChannel, isAnimatedGif, isAnimatedWebp, isHeifImage, jpegOrientation, looksLikeSvg, rasterContainer } from '#api/lib/image-headers'
import type { ImageCrop, ImageHeader, ImagePreflightFile, ImageRegion } from '#api/types/interfaces/images'
import type { ImagePreflight, ImagePreflightProblem } from '#api/types/types/images'
import type { ImageFrame } from '#api/types/interfaces/media'

const clamp = (value: number, low: number, high: number): number =>
  Math.min(high, Math.max(low, value))

export const isWholeImage = (crop: ImageCrop): boolean =>
  crop.x <= IMAGE_CROP_TOLERANCE &&
  crop.y <= IMAGE_CROP_TOLERANCE &&
  crop.width >= 1 - IMAGE_CROP_TOLERANCE &&
  crop.height >= 1 - IMAGE_CROP_TOLERANCE

export const cropRegion = (crop: ImageCrop, image: ImageFrame): ImageRegion => {
  const left = clamp(Math.round(crop.x * image.width), 0, image.width - 1)
  const top = clamp(Math.round(crop.y * image.height), 0, image.height - 1)
  const right = clamp(Math.round((crop.x + crop.width) * image.width), left + 1, image.width)
  const bottom = clamp(Math.round((crop.y + crop.height) * image.height), top + 1, image.height)
  return { left, top, width: right - left, height: bottom - top }
}

export const fittedFrame = (frame: ImageFrame, box: ImageFrame): ImageFrame => {
  const scale = Math.min(1, box.width / frame.width, box.height / frame.height)
  return {
    width: Math.max(1, Math.round(frame.width * scale)),
    height: Math.max(1, Math.round(frame.height * scale)),
  }
}

const keptSize = (
  width: number,
  height: number,
  image: ImageFrame,
  aspect: number | null,
): ImageFrame => {
  const leastWidth = Math.min(IMAGE_CROP_MIN_SOURCE_PX, image.width)
  const leastHeight = Math.min(IMAGE_CROP_MIN_SOURCE_PX, image.height)
  if (aspect === null) {
    return {
      width: clamp(width, leastWidth, image.width),
      height: clamp(height, leastHeight, image.height),
    }
  }
  const locked = Math.max(
    Math.min(width, height * aspect),
    IMAGE_CROP_MIN_SOURCE_PX,
    IMAGE_CROP_MIN_SOURCE_PX * aspect,
  )
  const fit = Math.min(1, image.width / locked, image.height / (locked / aspect))
  return { width: locked * fit, height: (locked / aspect) * fit }
}

export const settledCrop = (
  crop: ImageCrop,
  image: ImageFrame,
  aspect: number | null,
): ImageCrop => {
  const kept = keptSize(crop.width * image.width, crop.height * image.height, image, aspect)
  const centerX = (crop.x + crop.width / 2) * image.width
  const centerY = (crop.y + crop.height / 2) * image.height
  const left = clamp(centerX - kept.width / 2, 0, image.width - kept.width)
  const top = clamp(centerY - kept.height / 2, 0, image.height - kept.height)
  return {
    x: left / image.width,
    y: top / image.height,
    width: kept.width / image.width,
    height: kept.height / image.height,
  }
}

const cappedBox = (box: ImageFrame): ImageFrame => ({
  width: Math.min(box.width, IMAGE_CROP_MAX_EDGE),
  height: Math.min(box.height, IMAGE_CROP_MAX_EDGE),
})

export const cropOutputFrame = (region: ImageFrame, box: ImageFrame): ImageFrame =>
  fittedFrame(region, cappedBox(box))

export const keepsOriginal = (
  crop: ImageCrop,
  image: ImageFrame,
  box: ImageFrame,
  bytes: number,
): boolean => {
  const capped = cappedBox(box)
  return (
    isWholeImage(crop) &&
    image.width <= capped.width &&
    image.height <= capped.height &&
    bytes <= IMAGE_KEEP_ORIGINAL_MAX_BYTES
  )
}

export const previewFrame = (image: ImageFrame): ImageFrame => fittedFrame(image, IMAGE_PREVIEW_BOX)

export const scaledRegion = (region: ImageRegion, from: ImageFrame, to: ImageFrame): ImageRegion => {
  const scaleX = to.width / from.width
  const scaleY = to.height / from.height
  const left = clamp(region.left * scaleX, 0, to.width)
  const top = clamp(region.top * scaleY, 0, to.height)
  return {
    left,
    top,
    width: Math.min(region.width * scaleX, to.width - left),
    height: Math.min(region.height * scaleY, to.height - top),
  }
}

export const matchedFrame = (expected: ImageFrame, seen: ImageFrame): ImageFrame => {
  const ratio = seen.width / seen.height
  const straight = Math.abs(Math.log((ratio * expected.height) / expected.width))
  const turned = Math.abs(Math.log((ratio * expected.width) / expected.height))
  return turned < straight ? { width: expected.height, height: expected.width } : expected
}

export const readImageHeader = (bytes: Uint8Array): ImageHeader | null => {
  const format = rasterContainer(bytes)
  if (!format) return null
  const gif = format === IMAGE_CONTAINERS.GIF
  const frame = gif ? gifImageFrame(bytes) : encodedFrame(bytes)
  if (!frame) return null
  const orientation = format === IMAGE_CONTAINERS.JPEG ? jpegOrientation(bytes) : EXIF_UPRIGHT
  const turned = EXIF_QUARTER_TURNS.has(orientation)
  return {
    format,
    width: turned ? frame.height : frame.width,
    height: turned ? frame.width : frame.height,
    alpha: hasAlphaChannel(bytes, format),
    animated: gif ? isAnimatedGif(bytes) : isAnimatedWebp(bytes),
    orientation,
  }
}

const refusedImage = (problem: ImagePreflightProblem): ImagePreflight => ({ ok: false, problem })

const takes = (file: ImagePreflightFile, type: string): boolean =>
  file.accepts.some((accepted) => accepted === type)

export const preflightImage = (bytes: Uint8Array, file: ImagePreflightFile): ImagePreflight => {
  if (file.size <= 0) return refusedImage(IMAGE_PREFLIGHT_PROBLEMS.EMPTY)
  if (isHeifImage(bytes)) return refusedImage(IMAGE_PREFLIGHT_PROBLEMS.HEIF)
  const header = readImageHeader(bytes)
  const type = header
    ? IMAGE_CONTAINER_MIME_TYPES[header.format]
    : looksLikeSvg(bytes)
      ? IMAGE_MIME_TYPES.SVG
      : null
  if (!type) {
    return refusedImage(
      takes(file, normalizeImageMimeType(file.type))
        ? IMAGE_PREFLIGHT_PROBLEMS.UNREADABLE
        : IMAGE_PREFLIGHT_PROBLEMS.WRONG_TYPE,
    )
  }
  if (!takes(file, type)) return refusedImage(IMAGE_PREFLIGHT_PROBLEMS.WRONG_TYPE)
  if (file.size > IMAGE_INPUT_MAX_BYTES) return refusedImage(IMAGE_PREFLIGHT_PROBLEMS.TOO_LARGE)
  if (header && header.width * header.height > MAX_IMAGE_PIXELS) {
    return refusedImage(IMAGE_PREFLIGHT_PROBLEMS.TOO_MANY_PIXELS)
  }
  return { ok: true, type, header }
}
