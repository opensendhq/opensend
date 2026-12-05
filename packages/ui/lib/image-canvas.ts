import { IMAGE_CROP_HALVING_RATIO } from '#ui/constants/image-crop'
import type { ImageRegion } from '@repo/api/types/interfaces/images'
import type { ImageFrame } from '@repo/api/types/interfaces/media'
import type { ImageMimeType } from '@repo/api/types/types/images'

export const canvasOf = (frame: ImageFrame): HTMLCanvasElement => {
  const canvas = document.createElement('canvas')
  canvas.width = frame.width
  canvas.height = frame.height
  return canvas
}

export const contextOf = (canvas: HTMLCanvasElement): CanvasRenderingContext2D => {
  const context = canvas.getContext('2d')
  if (!context) throw new Error('The browser gave no canvas to draw on.')
  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = 'high'
  return context
}

export const releaseCanvas = (canvas: HTMLCanvasElement | null): void => {
  if (!canvas) return
  canvas.width = 0
  canvas.height = 0
}

export const wholeOf = (frame: ImageFrame): ImageRegion => ({
  left: 0,
  top: 0,
  width: frame.width,
  height: frame.height,
})

const halvedFrame = (region: ImageRegion, target: ImageFrame): ImageFrame => ({
  width: Math.max(target.width, Math.round(region.width / IMAGE_CROP_HALVING_RATIO)),
  height: Math.max(target.height, Math.round(region.height / IMAGE_CROP_HALVING_RATIO)),
})

const farFrom = (region: ImageRegion, target: ImageFrame): boolean =>
  region.width >= target.width * IMAGE_CROP_HALVING_RATIO &&
  region.height >= target.height * IMAGE_CROP_HALVING_RATIO

export const drawnCanvas = (
  source: CanvasImageSource,
  area: ImageRegion,
  target: ImageFrame,
): HTMLCanvasElement => {
  let from: CanvasImageSource = source
  let region = area
  let step: HTMLCanvasElement | null = null
  while (farFrom(region, target)) {
    const next = canvasOf(halvedFrame(region, target))
    contextOf(next).drawImage(
      from,
      region.left,
      region.top,
      region.width,
      region.height,
      0,
      0,
      next.width,
      next.height,
    )
    releaseCanvas(step)
    step = next
    from = next
    region = wholeOf(next)
  }
  const output = canvasOf(target)
  contextOf(output).drawImage(
    from,
    region.left,
    region.top,
    region.width,
    region.height,
    0,
    0,
    target.width,
    target.height,
  )
  releaseCanvas(step)
  return output
}

export const isTransparent = (canvas: HTMLCanvasElement): boolean => {
  const { data } = contextOf(canvas).getImageData(0, 0, canvas.width, canvas.height)
  for (let index = 3; index < data.length; index += 4) {
    if (data[index] !== 255) return true
  }
  return false
}

export const encodedCanvas = (
  canvas: HTMLCanvasElement,
  type: ImageMimeType,
  quality: number,
): Promise<Blob> =>
  new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error(type))), type, quality)
  })
