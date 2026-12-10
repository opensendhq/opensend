import { IMAGE_CROP_MAX_EDGE } from '@repo/api/constants/images'
import type { ImageFrame } from '@repo/api/types/interfaces/media'
import { IMAGE_CROP_MIN_SOURCE_PX, IMAGE_CROP_PREVIEW_BOX } from '#ui/constants/image-crop'
import type {
  ImageCrop,
  ImageCropLens,
  ImageCropPoint,
  ImageCropView,
  ImageRegion,
} from '#ui/types/interfaces/image-crop'

const clamp = (value: number, low: number, high: number): number =>
  Math.min(high, Math.max(low, value))

const insideImage = (crop: ImageCrop): ImageCrop => ({
  x: crop.x,
  y: crop.y,
  width: Math.min(crop.width, 1 - crop.x),
  height: Math.min(crop.height, 1 - crop.y),
})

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

export const coverScale = (image: ImageFrame, frame: ImageFrame): number =>
  Math.max(frame.width / image.width, frame.height / image.height)

export const frameLens = (image: ImageFrame, frame: ImageFrame): ImageCropLens => ({
  window: frame,
  scale: coverScale(image, frame),
})

const lensSeen = (zoom: number, image: ImageFrame, lens: ImageCropLens): ImageFrame => ({
  width: Math.min(1, lens.window.width / (image.width * lens.scale * zoom)),
  height: Math.min(1, lens.window.height / (image.height * lens.scale * zoom)),
})

const lensView = (
  view: ImageCropView,
  image: ImageFrame,
  lens: ImageCropLens,
  maxZoom: number,
): ImageCropView => {
  const zoom = clamp(view.zoom, 1, Math.max(1, maxZoom))
  const seen = lensSeen(zoom, image, lens)
  return {
    zoom,
    centerX: clamp(view.centerX, seen.width / 2, 1 - seen.width / 2),
    centerY: clamp(view.centerY, seen.height / 2, 1 - seen.height / 2),
  }
}

export const deepestZoom = (lens: ImageCropLens, cap: number): number =>
  clamp(
    Math.min(lens.window.width, lens.window.height) / (lens.scale * IMAGE_CROP_MIN_SOURCE_PX),
    1,
    Math.max(1, cap),
  )

export const viewCrop = (view: ImageCropView, image: ImageFrame, frame: ImageFrame): ImageCrop => {
  const seen = lensSeen(view.zoom, image, frameLens(image, frame))
  return insideImage({
    x: clamp(view.centerX - seen.width / 2, 0, 1),
    y: clamp(view.centerY - seen.height / 2, 0, 1),
    width: seen.width,
    height: seen.height,
  })
}

export const pannedView = (
  view: ImageCropView,
  delta: ImageCropPoint,
  image: ImageFrame,
  frame: ImageFrame,
  maxZoom: number,
): ImageCropView => {
  const lens = frameLens(image, frame)
  const scale = lens.scale * view.zoom
  return lensView(
    {
      zoom: view.zoom,
      centerX: view.centerX - delta.x / (image.width * scale),
      centerY: view.centerY - delta.y / (image.height * scale),
    },
    image,
    lens,
    maxZoom,
  )
}

export const zoomedView = (
  view: ImageCropView,
  zoom: number,
  focus: ImageCropPoint,
  image: ImageFrame,
  frame: ImageFrame,
  maxZoom: number,
): ImageCropView => {
  const lens = frameLens(image, frame)
  const next = clamp(zoom, 1, Math.max(1, maxZoom))
  const shift = 1 / (lens.scale * view.zoom) - 1 / (lens.scale * next)
  return lensView(
    {
      zoom: next,
      centerX: view.centerX + (focus.x / image.width) * shift,
      centerY: view.centerY + (focus.y / image.height) * shift,
    },
    image,
    lens,
    maxZoom,
  )
}

export const viewPlacement = (
  view: ImageCropView,
  image: ImageFrame,
  frame: ImageFrame,
): ImageRegion => {
  const lens = frameLens(image, frame)
  const scale = lens.scale * view.zoom
  const width = image.width * scale
  const height = image.height * scale
  return {
    width,
    height,
    left: lens.window.width / 2 - view.centerX * width,
    top: lens.window.height / 2 - view.centerY * height,
  }
}

export const cropFrameIn = (area: ImageFrame, aspect: number, inset: number): ImageFrame => {
  const width = Math.max(1, area.width - inset * 2)
  const height = Math.max(1, area.height - inset * 2)
  return width / height > aspect
    ? { width: height * aspect, height }
    : { width, height: width / aspect }
}

export const settledCrop = (crop: ImageCrop, image: ImageFrame, aspect: number): ImageCrop => {
  const width = crop.width * image.width
  const height = crop.height * image.height
  const locked = Math.max(
    Math.min(width, height * aspect),
    IMAGE_CROP_MIN_SOURCE_PX,
    IMAGE_CROP_MIN_SOURCE_PX * aspect,
  )
  const fit = Math.min(1, image.width / locked, image.height / (locked / aspect))
  const kept = { width: locked * fit, height: (locked / aspect) * fit }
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

export const cropOutputFrame = (region: ImageFrame, box: ImageFrame): ImageFrame =>
  fittedFrame(region, {
    width: Math.min(box.width, IMAGE_CROP_MAX_EDGE),
    height: Math.min(box.height, IMAGE_CROP_MAX_EDGE),
  })

export const previewFrame = (image: ImageFrame): ImageFrame =>
  fittedFrame(image, IMAGE_CROP_PREVIEW_BOX)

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
