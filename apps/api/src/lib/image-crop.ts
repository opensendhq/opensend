import {
  IMAGE_CONTAINER_MIME_TYPES,
  IMAGE_CONTAINERS,
  IMAGE_INPUT_MAX_BYTES,
  IMAGE_MIME_TYPES,
  IMAGE_PREFLIGHT_PROBLEMS,
  MAX_IMAGE_PIXELS,
} from '#api/constants/images'
import { normalizeImageMimeType } from '#api/lib/image-values'
import { EXIF_QUARTER_TURNS, EXIF_UPRIGHT } from '#api/constants/media'
import { encodedFrame, gifImageFrame, hasAlphaChannel, isAnimatedGif, isAnimatedWebp, isHeifImage, jpegOrientation, looksLikeSvg, rasterContainer } from '#api/lib/image-headers'
import type { ImageHeader, ImagePreflightFile } from '#api/types/interfaces/images'
import type { ImagePreflight, ImagePreflightProblem } from '#api/types/types/images'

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
