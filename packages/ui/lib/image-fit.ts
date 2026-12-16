import { EXIF_UPRIGHT } from '@repo/api/constants/media'
import { IMAGE_CONTAINER_MIME_TYPES, IMAGE_MIME_TYPES } from '@repo/api/constants/images'
import { formatImageBytes } from '@repo/api/image-values'
import type { ImageHeader } from '@repo/api/types/interfaces/images'
import type { ImageFrame } from '@repo/api/types/interfaces/media'
import type { ImageMimeType } from '@repo/api/types/types/images'
import { IMAGE_BITMAP_QUALITY } from '#ui/constants/image-crop'
import {
  IMAGE_FIT_CHANGES,
  IMAGE_FIT_CONVERT_COPY,
  IMAGE_FIT_PROBE_EDGE,
  IMAGE_FIT_QUALITY,
  IMAGE_FIT_SHRINK_COPY,
  imageFitAnimatedCopy,
} from '#ui/constants/image-fit'
import { canvasOf, contextOf, drawnCanvas, encodedCanvas, releaseCanvas, wholeOf } from '#ui/lib/image-canvas'
import { matchedFrame } from '#ui/lib/image-crop-view'
import {
  firstFitFrame,
  fitName,
  fitTypeOf,
  nextFitFrame,
  sizedSvg,
  svgDrawnFrame,
  svgFrameOf,
} from '#ui/lib/image-fit-plan'
import { decodeBitmap, resizedTo } from '#ui/lib/image-load'
import type { ImageCropProblem } from '#ui/types/interfaces/image-crop'
import type { ImageFitNote } from '#ui/types/interfaces/image-fit'
import type { ImageFitResult, ImagePreflightPassed } from '#ui/types/types/image-fit'

const refusedWith = (problem: ImageCropProblem): ImageFitResult => ({ ok: false, ...problem })

const fittedFile = (
  blob: Blob,
  name: string,
  type: ImageMimeType,
  change: ImageFitNote,
): ImageFitResult => ({
  ok: true,
  file: new File([blob], fitName(name, type), { type, lastModified: Date.now() }),
  change,
})

const loadedPicture = (address: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const picture = new Image()
    picture.onload = () => resolve(picture)
    picture.onerror = () => reject(new Error(IMAGE_MIME_TYPES.SVG))
    picture.src = address
  })

const drawnSvg = async (markup: string, frame: ImageFrame): Promise<Blob> => {
  const address = URL.createObjectURL(new Blob([markup], { type: IMAGE_MIME_TYPES.SVG }))
  const canvas = canvasOf(frame)
  try {
    const picture = await loadedPicture(address)
    contextOf(canvas).drawImage(picture, 0, 0, frame.width, frame.height)
    return await encodedCanvas(canvas, IMAGE_MIME_TYPES.PNG, IMAGE_FIT_QUALITY)
  } finally {
    releaseCanvas(canvas)
    URL.revokeObjectURL(address)
  }
}

const fitSvg = async (file: File, limit: number): Promise<ImageFitResult> => {
  const text = await file.text()
  const displayed = svgFrameOf(text)
  let frame: ImageFrame | null = svgDrawnFrame(displayed)
  while (frame) {
    const blob = await drawnSvg(sizedSvg(text, displayed, frame), frame)
    if (blob.size <= limit) {
      return fittedFile(blob, file.name, IMAGE_MIME_TYPES.PNG, {
        kind: IMAGE_FIT_CHANGES.SVG,
        frame,
        size: file.size,
      })
    }
    frame = nextFitFrame(frame, blob.size, limit)
  }
  return refusedWith(IMAGE_FIT_SHRINK_COPY())
}

const turnedFrame = (frame: ImageFrame): ImageFrame => ({ width: frame.height, height: frame.width })

const decodedAt = async (file: File, header: ImageHeader, frame: ImageFrame): Promise<ImageBitmap> => {
  if (header.orientation === EXIF_UPRIGHT) return decodeBitmap(file, resizedTo(frame))
  const upright = { width: header.width, height: header.height }
  const probe = await decodeBitmap(file, {
    resizeWidth: IMAGE_FIT_PROBE_EDGE,
    resizeQuality: IMAGE_BITMAP_QUALITY,
  })
  const natural = matchedFrame(upright, probe)
  probe.close()
  const turned = natural.width !== upright.width || natural.height !== upright.height
  return decodeBitmap(file, resizedTo(turned ? turnedFrame(frame) : frame))
}

const fitAnimated = async (
  file: File,
  header: ImageHeader,
  limit: number,
): Promise<ImageFitResult> => {
  const type = IMAGE_CONTAINER_MIME_TYPES[header.format]
  const { animatedGifOf } = await import('#ui/lib/image-animated')
  let frame: ImageFrame | null = firstFitFrame({ width: header.width, height: header.height }, file.size, limit)
  while (frame) {
    const blob = await animatedGifOf(file, type, frame)
    if (!blob) {
      return refusedWith(imageFitAnimatedCopy(formatImageBytes(limit), formatImageBytes(file.size)))
    }
    if (blob.size <= limit) {
      return fittedFile(blob, file.name, IMAGE_MIME_TYPES.GIF, {
        kind: IMAGE_FIT_CHANGES.SMALLER,
        frame,
        size: file.size,
      })
    }
    frame = nextFitFrame(frame, blob.size, limit)
  }
  return refusedWith(IMAGE_FIT_SHRINK_COPY())
}

const fitRaster = async (
  file: File,
  header: ImageHeader,
  limit: number,
): Promise<ImageFitResult> => {
  if (header.animated) return fitAnimated(file, header, limit)
  const type = fitTypeOf(IMAGE_CONTAINER_MIME_TYPES[header.format])
  const first = firstFitFrame({ width: header.width, height: header.height }, file.size, limit)
  const bitmap = await decodedAt(file, header, first)
  try {
    let frame: ImageFrame | null = { width: bitmap.width, height: bitmap.height }
    while (frame) {
      const canvas = drawnCanvas(bitmap, wholeOf(bitmap), frame)
      try {
        const blob = await encodedCanvas(canvas, type, IMAGE_FIT_QUALITY)
        if (blob.size <= limit) {
          return fittedFile(blob, file.name, type, {
            kind: IMAGE_FIT_CHANGES.SMALLER,
            frame,
            size: file.size,
          })
        }
        frame = nextFitFrame(frame, blob.size, limit)
      } finally {
        releaseCanvas(canvas)
      }
    }
    return refusedWith(IMAGE_FIT_SHRINK_COPY())
  } finally {
    bitmap.close()
  }
}

export const fitImageFile = async (
  checked: ImagePreflightPassed,
  limit: number,
): Promise<ImageFitResult> => {
  if (!checked.vector && checked.file.size <= limit) {
    return { ok: true, file: checked.file, change: null }
  }
  try {
    return checked.vector
      ? await fitSvg(checked.file, limit)
      : await fitRaster(checked.file, checked.header, limit)
  } catch {
    return refusedWith(checked.vector ? IMAGE_FIT_CONVERT_COPY() : IMAGE_FIT_SHRINK_COPY())
  }
}
