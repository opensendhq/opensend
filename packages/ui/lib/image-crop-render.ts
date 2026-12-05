import { cropOutputFrame, cropRegion, scaledRegion, settledCrop } from '@repo/api/image-crop'
import {
  IMAGE_CROP_DECODE_MAX_PIXELS,
  IMAGE_FILE_EXTENSIONS,
  IMAGE_MIME_TYPES,
} from '@repo/api/constants/images'
import { IMAGE_CROP_JPEG_QUALITY } from '#ui/constants/image-crop'
import { decodeBitmap, decodeRegion, resizedTo } from '#ui/lib/image-load'
import {
  drawnCanvas,
  encodedCanvas,
  isTransparent,
  releaseCanvas,
  wholeOf,
} from '#ui/lib/image-canvas'
import type { ImageCrop, ImageHeader, ImageRegion } from '@repo/api/types/interfaces/images'
import type { ImageFrame } from '@repo/api/types/interfaces/media'
import type { ImageMimeType } from '@repo/api/types/types/images'
import type {
  CropBitmap,
  CropRender,
  CropSource,
  ImageCropSpec,
} from '#ui/types/interfaces/image-crop'

const decodeScale = (natural: ImageFrame, region: ImageRegion, output: ImageFrame): number =>
  Math.min(
    1,
    Math.max(output.width / region.width, output.height / region.height),
    Math.sqrt(IMAGE_CROP_DECODE_MAX_PIXELS / (natural.width * natural.height)),
  )

const isWholeRegion = (region: ImageRegion, natural: ImageFrame): boolean =>
  region.width === natural.width && region.height === natural.height

const regionBitmap = async (
  source: CropSource,
  region: ImageRegion,
  output: ImageFrame,
): Promise<CropBitmap> => {
  const { file, natural } = source
  if (source.upright && !isWholeRegion(region, natural)) {
    const bitmap = await decodeRegion(file, region, resizedTo(output))
    return { bitmap, area: wholeOf(bitmap) }
  }
  const scale = decodeScale(natural, region, output)
  const scaled = {
    width: Math.max(1, Math.round(natural.width * scale)),
    height: Math.max(1, Math.round(natural.height * scale)),
  }
  const bitmap = await decodeBitmap(file, scale < 1 ? resizedTo(scaled) : {})
  return { bitmap, area: scaledRegion(region, natural, bitmap) }
}

const drawnOutput = (
  decoded: CropBitmap,
  output: ImageFrame,
  signal: AbortSignal | undefined,
): HTMLCanvasElement => {
  try {
    signal?.throwIfAborted()
    return drawnCanvas(decoded.bitmap, decoded.area, output)
  } finally {
    decoded.bitmap.close()
  }
}

const outputType = (
  spec: ImageCropSpec,
  header: ImageHeader,
  canvas: HTMLCanvasElement,
): ImageMimeType => {
  if (spec.lossless) return IMAGE_MIME_TYPES.PNG
  return header.alpha && isTransparent(canvas) ? IMAGE_MIME_TYPES.PNG : IMAGE_MIME_TYPES.JPEG
}

const renamed = (name: string, type: ImageMimeType): string => {
  const dot = name.lastIndexOf('.')
  return `${dot > 0 ? name.slice(0, dot) : name}.${IMAGE_FILE_EXTENSIONS[type]}`
}

export const croppedRegion = (
  source: CropSource,
  crop: ImageCrop,
  spec: ImageCropSpec,
): ImageRegion =>
  cropRegion(settledCrop(crop, source.natural, spec.frame?.aspect ?? null), source.natural)

export const renderCrop = async ({ source, crop, spec, signal }: CropRender): Promise<File> => {
  const region = croppedRegion(source, crop, spec)
  const output = cropOutputFrame(region, spec.box)
  signal?.throwIfAborted()
  const canvas = drawnOutput(await regionBitmap(source, region, output), output, signal)
  try {
    const type = outputType(spec, source.header, canvas)
    const blob = await encodedCanvas(canvas, type, IMAGE_CROP_JPEG_QUALITY)
    signal?.throwIfAborted()
    return new File([blob], renamed(source.file.name, type), { type, lastModified: Date.now() })
  } finally {
    releaseCanvas(canvas)
  }
}
