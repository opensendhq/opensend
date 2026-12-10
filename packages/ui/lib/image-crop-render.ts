import { IMAGE_MIME_TYPES } from '@repo/api/constants/images'
import type { ImageFrame } from '@repo/api/types/interfaces/media'
import {
  IMAGE_CROP_DECODE_MAX_PIXELS,
  IMAGE_CROP_WEBP_EXTENSION,
} from '#ui/constants/image-crop'
import { drawnCanvas, releaseCanvas, wholeOf } from '#ui/lib/image-canvas'
import {
  cropOutputFrame,
  cropRegion,
  scaledRegion,
  settledCrop,
} from '#ui/lib/image-crop-view'
import { decodeBitmap, decodeRegion, resizedTo } from '#ui/lib/image-load'
import { webpOf } from '#ui/lib/image-webp'
import type {
  CropBitmap,
  CropRender,
  CropSource,
  ImageRegion,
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

const renamed = (name: string): string => {
  const dot = name.lastIndexOf('.')
  return `${dot > 0 ? name.slice(0, dot) : name}.${IMAGE_CROP_WEBP_EXTENSION}`
}

export const renderCrop = async ({ source, crop, spec, signal }: CropRender): Promise<File> => {
  const aspect = spec.frame?.aspect ?? null
  const settled = aspect === null ? crop : settledCrop(crop, source.natural, aspect)
  const region = cropRegion(settled, source.natural)
  const output = cropOutputFrame(region, spec.box)
  signal?.throwIfAborted()
  const canvas = drawnOutput(await regionBitmap(source, region, output), output, signal)
  try {
    const blob = await webpOf(canvas, spec.maxBytes)
    signal?.throwIfAborted()
    return new File([blob], renamed(source.file.name), {
      type: IMAGE_MIME_TYPES.WEBP,
      lastModified: Date.now(),
    })
  } finally {
    releaseCanvas(canvas)
  }
}
