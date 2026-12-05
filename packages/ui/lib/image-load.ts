import { matchedFrame, previewFrame } from '@repo/api/image-crop'
import { EXIF_UPRIGHT } from '@repo/api/constants/media'
import { IMAGE_BITMAP_ORIENTATION, IMAGE_BITMAP_QUALITY } from '#ui/constants/image-crop'
import { drawnCanvas, releaseCanvas, wholeOf } from '#ui/lib/image-canvas'
import type { CropSource, PickedImage } from '#ui/types/interfaces/image-crop'
import type { ImageRegion } from '@repo/api/types/interfaces/images'
import type { ImageFrame } from '@repo/api/types/interfaces/media'

let loads = 0

const turnedUpright = (options: ImageBitmapOptions): ImageBitmapOptions => ({
  ...options,
  imageOrientation: IMAGE_BITMAP_ORIENTATION,
})

export const resizedTo = (frame: ImageFrame): ImageBitmapOptions => ({
  resizeWidth: frame.width,
  resizeHeight: frame.height,
  resizeQuality: IMAGE_BITMAP_QUALITY,
})

export const decodeBitmap = async (
  file: Blob,
  options: ImageBitmapOptions,
): Promise<ImageBitmap> => {
  try {
    return await createImageBitmap(file, turnedUpright(options))
  } catch (error) {
    if (!(error instanceof TypeError)) throw error
    return createImageBitmap(file, options)
  }
}

export const decodeRegion = async (
  file: Blob,
  region: ImageRegion,
  options: ImageBitmapOptions,
): Promise<ImageBitmap> => {
  const { left, top, width, height } = region
  try {
    return await createImageBitmap(file, left, top, width, height, turnedUpright(options))
  } catch (error) {
    if (!(error instanceof TypeError)) throw error
    return createImageBitmap(file, left, top, width, height, options)
  }
}

const previewOptions = (expected: ImageFrame): ImageBitmapOptions => {
  const wanted = previewFrame(expected)
  return wanted.width < expected.width
    ? { resizeWidth: wanted.width, resizeQuality: IMAGE_BITMAP_QUALITY }
    : {}
}

const shrunkPreview = async (bitmap: ImageBitmap, natural: ImageFrame): Promise<ImageBitmap> => {
  const wanted = previewFrame(natural)
  if (bitmap.width <= wanted.width && bitmap.height <= wanted.height) return bitmap
  let canvas: HTMLCanvasElement | null = null
  try {
    canvas = drawnCanvas(bitmap, wholeOf(bitmap), wanted)
    return await createImageBitmap(canvas)
  } finally {
    bitmap.close()
    releaseCanvas(canvas)
  }
}

export const loadCropSource = async ({ file, header }: PickedImage): Promise<CropSource> => {
  const expected = { width: header.width, height: header.height }
  const decoded = await decodeBitmap(file, previewOptions(expected))
  const natural = matchedFrame(expected, decoded)
  const preview = await shrunkPreview(decoded, natural)
  const turned = natural.width !== expected.width || natural.height !== expected.height
  loads += 1
  return {
    id: loads,
    file,
    header,
    natural,
    preview,
    upright: header.orientation === EXIF_UPRIGHT && !turned,
  }
}

export const releaseCropSource = (source: CropSource | null): void => {
  source?.preview.close()
}
