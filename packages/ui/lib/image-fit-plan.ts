import { IMAGE_FILE_EXTENSIONS, IMAGE_MIME_TYPES } from '@repo/api/constants/images'
import type { ImageFrame } from '@repo/api/types/interfaces/media'
import type { ImageMimeType } from '@repo/api/types/types/images'
import {
  IMAGE_FIT_COMMENT_START,
  IMAGE_FIT_FLOOR_EDGE,
  IMAGE_FIT_MARGIN,
  IMAGE_FIT_MAX_EDGE,
  IMAGE_FIT_NAME_MAX,
  IMAGE_FIT_NAME_TYPES,
  IMAGE_FIT_PIXEL_UNIT,
  IMAGE_FIT_STEP_LARGEST,
  IMAGE_FIT_STEP_SMALLEST,
  IMAGE_FIT_SVG_DEFAULT_FRAME,
  IMAGE_FIT_SVG_HEIGHT,
  IMAGE_FIT_SVG_LENGTH,
  IMAGE_FIT_SVG_LIST,
  IMAGE_FIT_SVG_ROOT,
  IMAGE_FIT_SVG_SCALE,
  IMAGE_FIT_SVG_SIZES,
  IMAGE_FIT_SVG_TAG_START,
  IMAGE_FIT_SVG_UNITS,
  IMAGE_FIT_SVG_VIEW_BOX,
  IMAGE_FIT_SVG_WIDTH,
  IMAGE_FIT_VIEW_BOX_PARTS,
} from '#ui/constants/image-fit'
import type { ImageSvgRoot } from '#ui/types/interfaces/image-fit'

const longestOf = (frame: ImageFrame): number => Math.max(frame.width, frame.height)

const scaledFrame = (frame: ImageFrame, scale: number): ImageFrame => ({
  width: Math.max(1, Math.round(frame.width * scale)),
  height: Math.max(1, Math.round(frame.height * scale)),
})

const attributeOf = (tag: string, pattern: RegExp): string | undefined => {
  const match = tag.match(pattern)
  return match ? (match[1] ?? match[2]) : undefined
}

const lengthOf = (value: string | undefined): number | null => {
  const match = value?.match(IMAGE_FIT_SVG_LENGTH)
  if (!match) return null
  const unit = IMAGE_FIT_SVG_UNITS[(match[2] ?? IMAGE_FIT_PIXEL_UNIT).toLowerCase()] ?? 0
  const pixels = Number(match[1]) * unit
  return Number.isFinite(pixels) && pixels > 0 ? pixels : null
}

const viewBoxOf = (tag: string): ImageFrame | null => {
  const parts = (attributeOf(tag, IMAGE_FIT_SVG_VIEW_BOX) ?? '')
    .trim()
    .split(IMAGE_FIT_SVG_LIST)
    .map(Number)
  const [, , width = 0, height = 0] = parts
  const usable =
    parts.length === IMAGE_FIT_VIEW_BOX_PARTS &&
    parts.every(Number.isFinite) &&
    width > 0 &&
    height > 0
  return usable ? { width, height } : null
}

export const svgRootOf = (text: string): ImageSvgRoot | null => {
  for (const match of text.matchAll(IMAGE_FIT_SVG_ROOT)) {
    if (!match[0].startsWith(IMAGE_FIT_COMMENT_START)) return { tag: match[0], index: match.index }
  }
  return null
}

export const svgFrameOf = (text: string): ImageFrame => {
  const tag = svgRootOf(text)?.tag ?? ''
  const width = lengthOf(attributeOf(tag, IMAGE_FIT_SVG_WIDTH))
  const height = lengthOf(attributeOf(tag, IMAGE_FIT_SVG_HEIGHT))
  const box = viewBoxOf(tag)
  if (width && height) return { width, height }
  if (box && width) return { width, height: (width * box.height) / box.width }
  if (box && height) return { width: (height * box.width) / box.height, height }
  if (box) return box
  return {
    width: width ?? IMAGE_FIT_SVG_DEFAULT_FRAME.width,
    height: height ?? IMAGE_FIT_SVG_DEFAULT_FRAME.height,
  }
}

export const svgDrawnFrame = (displayed: ImageFrame): ImageFrame =>
  scaledFrame(displayed, Math.min(IMAGE_FIT_SVG_SCALE, IMAGE_FIT_MAX_EDGE / longestOf(displayed)))

export const sizedSvg = (text: string, displayed: ImageFrame, frame: ImageFrame): string => {
  const root = svgRootOf(text)
  if (!root) return text
  const box = viewBoxOf(root.tag) ? '' : ` viewBox="0 0 ${displayed.width} ${displayed.height}"`
  const tag = root.tag
    .replace(IMAGE_FIT_SVG_SIZES, '')
    .replace(IMAGE_FIT_SVG_TAG_START, () => `<svg width="${frame.width}" height="${frame.height}"${box}`)
  return `${text.slice(0, root.index)}${tag}${text.slice(root.index + root.tag.length)}`
}

export const fitTypeOf = (type: ImageMimeType): ImageMimeType =>
  type === IMAGE_MIME_TYPES.JPEG ? IMAGE_MIME_TYPES.JPEG : IMAGE_MIME_TYPES.PNG

export const firstFitFrame = (frame: ImageFrame, size: number, limit: number): ImageFrame =>
  scaledFrame(
    frame,
    Math.min(1, IMAGE_FIT_MAX_EDGE / longestOf(frame), Math.sqrt(limit / size) * IMAGE_FIT_MARGIN),
  )

export const nextFitFrame = (frame: ImageFrame, got: number, limit: number): ImageFrame | null => {
  const ratio = Math.min(
    IMAGE_FIT_STEP_LARGEST,
    Math.max(IMAGE_FIT_STEP_SMALLEST, Math.sqrt(limit / got) * IMAGE_FIT_MARGIN),
  )
  const next = scaledFrame(frame, ratio)
  return longestOf(next) < IMAGE_FIT_FLOOR_EDGE ? null : next
}

export const fitName = (name: string, type: ImageMimeType): string => {
  const dot = name.lastIndexOf('.')
  const base = dot > 0 ? name.slice(0, dot) : name
  const written = dot > 0 ? name.slice(dot + 1).toLowerCase() : ''
  if (IMAGE_FIT_NAME_TYPES[written] === type) return name
  const extension = IMAGE_FILE_EXTENSIONS[type]
  return `${base.slice(0, IMAGE_FIT_NAME_MAX - extension.length - 1)}.${extension}`
}
