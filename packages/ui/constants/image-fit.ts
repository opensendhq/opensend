import { IMAGE_MIME_TYPES } from '@repo/api/constants/images'
import type { ImageFrame } from '@repo/api/types/interfaces/media'
import type { ImageMimeType } from '@repo/api/types/types/images'
import type { ImageCropProblem } from '#ui/types/interfaces/image-crop'
import type { ImageFitChanges } from '#ui/types/interfaces/image-fit'
import type { GifColorFormat } from 'gifenc'
import { m } from '@repo/messages/paraglide/messages'

export const IMAGE_FIT_CHANGES: ImageFitChanges = {
  SVG: 'svg',
  SMALLER: 'smaller',
}

export const IMAGE_FIT_MAX_EDGE: number = 2400

export const IMAGE_FIT_FLOOR_EDGE: number = 320

export const IMAGE_FIT_SVG_SCALE: number = 2

export const IMAGE_FIT_QUALITY: number = 0.86

export const IMAGE_FIT_FRAMES_MAX: number = 500

export const IMAGE_FIT_FRAME_DELAY_MS: number = 100

export const IMAGE_FIT_MICROSECONDS_PER_MS: number = 1000

export const IMAGE_FIT_GIF_COLORS: number = 256

export const IMAGE_FIT_GIF_FORMAT: GifColorFormat = 'rgba4444'

export const IMAGE_FIT_MARGIN: number = 0.9

export const IMAGE_FIT_STEP_LARGEST: number = 0.85

export const IMAGE_FIT_STEP_SMALLEST: number = 0.5

export const IMAGE_FIT_NAME_MAX: number = 255

export const IMAGE_FIT_PROBE_EDGE: number = 64

export const IMAGE_FIT_SVG_DEFAULT_FRAME: ImageFrame = { width: 300, height: 150 }

export const IMAGE_FIT_PIXEL_UNIT: string = 'px'

export const IMAGE_FIT_SVG_UNITS: Record<string, number> = {
  px: 1,
  pt: 96 / 72,
  pc: 16,
  in: 96,
  cm: 96 / 2.54,
  mm: 96 / 25.4,
  q: 96 / 101.6,
}

export const IMAGE_FIT_NAME_TYPES: Record<string, ImageMimeType> = {
  png: IMAGE_MIME_TYPES.PNG,
  jpg: IMAGE_MIME_TYPES.JPEG,
  jpeg: IMAGE_MIME_TYPES.JPEG,
}

export const IMAGE_FIT_COMMENT_START: string = '<!--'

export const IMAGE_FIT_SVG_ROOT: RegExp = /<!--[\s\S]*?(?:-->|$)|<svg(?=[\s/>])[^<>]*>/g

export const IMAGE_FIT_SVG_TAG_START: RegExp = /^<svg/

export const IMAGE_FIT_SVG_WIDTH: RegExp = /\swidth\s*=\s*(?:"([^"]*)"|'([^']*)')/

export const IMAGE_FIT_SVG_HEIGHT: RegExp = /\sheight\s*=\s*(?:"([^"]*)"|'([^']*)')/

export const IMAGE_FIT_SVG_VIEW_BOX: RegExp = /\sviewBox\s*=\s*(?:"([^"]*)"|'([^']*)')/

export const IMAGE_FIT_SVG_SIZES: RegExp = /\s(?:width|height)\s*=\s*(?:"[^"]*"|'[^']*')/g

export const IMAGE_FIT_SVG_LENGTH: RegExp =
  /^\s*((?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(?:\s*(px|pt|pc|in|cm|mm|q))?\s*$/i

export const IMAGE_FIT_SVG_LIST: RegExp = /[\s,]+/

export const IMAGE_FIT_VIEW_BOX_PARTS: number = 4

export const imageFitAnimatedCopy = (limit: string, size: string): ImageCropProblem => ({
  message: m['app.imageUpload.animatedTooLarge']({ size: limit }),
  description: m['app.imageUpload.animatedTooLargeDescription']({ size }),
})

export const IMAGE_FIT_CONVERT_COPY: () => ImageCropProblem = () => ({
  message: m['app.imageUpload.convertFailed'](),
  description: m['app.imageUpload.convertFailedDescription'](),
})

export const IMAGE_FIT_SHRINK_COPY: () => ImageCropProblem = () => ({
  message: m['app.imageUpload.shrinkFailed'](),
  description: m['app.imageUpload.shrinkFailedDescription'](),
})
