import {
  IMAGE_CROP_FRAMES,
  IMAGE_CROP_MAX_EDGE,
  IMAGE_CROP_SHAPES,
  IMAGE_FREE_CROP_FRAME,
  IMAGE_PREFLIGHT_PROBLEMS,
  IMAGE_UPLOAD_KINDS,
  IMAGE_UPLOAD_PRESETS,
  LOSSLESS_FIRST_KINDS,
  MAIL_IMAGE_MIME_TYPES,
  PHOTO_MIME_TYPES,
} from '@repo/api/constants/images'
import { INLINE_IMAGE_STORED_MAX_WIDTH } from '@repo/api/constants/inline-images'
import type { ImageCropFrame } from '@repo/api/types/interfaces/images'
import type { ImageFrame } from '@repo/api/types/interfaces/media'
import type {
  ImageCropShape,
  ImagePreflightProblem,
  ImageUploadKind,
} from '@repo/api/types/types/images'
import type {
  CropSourceState,
  EditorImageKinds,
  ImageCrop,
  ImageCropPoint,
  ImageCropProblem,
  ImageCropSpec,
  ImageCropView,
  ImagePreflightContext,
} from '#ui/types/interfaces/image-crop'
import type { ImageCropKind } from '#ui/types/types/image-crop'
import { MAX_STORED_PIXELS } from '#ui/constants/editor'
import { m } from '@repo/messages/paraglide/messages'

export const IMAGE_CROP_ZOOM_MAX: number = 8

export const IMAGE_CROP_ZOOM_STEP: number = 0.25

export const IMAGE_CROP_SLIDER_STEP: number = 0.01

export const IMAGE_CROP_WHEEL_RATE: number = 0.0015

export const IMAGE_CROP_WHEEL_OPTIONS: AddEventListenerOptions = { passive: false }

export const IMAGE_CROP_FRAME_INSET: number = 24

export const IMAGE_CROP_NUDGE_PX: number = 8

export const IMAGE_CROP_NUDGE_FAST_PX: number = 40

export const IMAGE_CROP_MIN_SOURCE_PX: number = 16

export const IMAGE_CROP_TOLERANCE: number = 0.000001

export const IMAGE_CROP_DECODE_MAX_PIXELS: number = 32_000_000

export const IMAGE_CROP_PREVIEW_BOX: ImageFrame = { width: 2048, height: 2048 }

export const IMAGE_CROP_WEBP_QUALITIES: readonly number[] = [0.86, 0.78, 0.68, 0.56, 0.44]

export const IMAGE_CROP_WEBP_EXTENSION: string = 'webp'

export const IMAGE_WEBP_SIMD_FILE: string = 'webp_enc_simd.wasm'

export const IMAGE_WEBP_PERCENT: number = 100

export const IMAGE_CROP_HALVING_RATIO: number = 2

export const IMAGE_BITMAP_ORIENTATION: ImageOrientation = 'from-image'

export const IMAGE_BITMAP_QUALITY: ResizeQuality = 'high'

export const IMAGE_CROP_START_VIEW: ImageCropView = { centerX: 0.5, centerY: 0.5, zoom: 1 }

export const IMAGE_CROP_CENTER: ImageCropPoint = { x: 0, y: 0 }

export const IMAGE_CROP_WHOLE: ImageCrop = { x: 0, y: 0, width: 1, height: 1 }

export const IMAGE_CROP_EMPTY_FRAME: ImageFrame = { width: 0, height: 0 }

export const IMAGE_CROP_SOURCE_PENDING: CropSourceState = { source: null, failed: false }

export const IMAGE_CROP_SOURCE_FAILED: CropSourceState = { source: null, failed: true }

export const PIXELS_PER_MEGAPIXEL: number = 1_000_000

export const IMAGE_CROP_FAILED_COPY: () => ImageCropProblem = () => ({
  message: m['app.imageCrop.failed'](),
  description: m['app.imageCrop.failedDescription'](),
})

export const IMAGE_UNREADABLE_COPY: () => ImageCropProblem = () => ({
  message: m['app.imageUpload.unreadable'](),
  description: m['app.imageUpload.unreadableDescription'](),
})

export const IMAGE_PREFLIGHT_COPY: Record<
  ImagePreflightProblem,
  (context: ImagePreflightContext) => ImageCropProblem
> = {
  [IMAGE_PREFLIGHT_PROBLEMS.EMPTY]: () => ({
    message: m['app.imageUpload.empty'](),
    description: m['app.imageUpload.emptyDescription'](),
  }),
  [IMAGE_PREFLIGHT_PROBLEMS.TOO_LARGE]: ({ limit, size }) => ({
    message: m['app.imageUpload.tooLarge']({ size: limit }),
    description: m['app.imageUpload.tooLargeDescription']({ size }),
  }),
  [IMAGE_PREFLIGHT_PROBLEMS.HEIF]: () => ({
    message: m['app.imageUpload.heif'](),
    description: m['app.imageUpload.heifDescription'](),
  }),
  [IMAGE_PREFLIGHT_PROBLEMS.WRONG_TYPE]: ({ formats }) => ({
    message: m['app.imageUpload.useFormats']({ formats }),
    description: m['app.imageUpload.wrongTypeDescription'](),
  }),
  [IMAGE_PREFLIGHT_PROBLEMS.UNREADABLE]: () => IMAGE_UNREADABLE_COPY(),
  [IMAGE_PREFLIGHT_PROBLEMS.TOO_MANY_PIXELS]: ({ megapixels }) => ({
    message: m['app.imageUpload.tooManyPixels']({ count: megapixels }),
    description: m['app.imageUpload.tooManyPixelsDescription'](),
  }),
}

export const IMAGE_EDITOR_CROP_BOX: ImageFrame = {
  width: MAX_STORED_PIXELS,
  height: IMAGE_CROP_MAX_EDGE,
}

export const IMAGE_COMPOSER_CROP_BOX: ImageFrame = {
  width: INLINE_IMAGE_STORED_MAX_WIDTH,
  height: IMAGE_CROP_MAX_EDGE,
}

export const EDITOR_IMAGE_KINDS: EditorImageKinds = {
  COMPOSER_IMAGE: 'composer-image',
  SIGNATURE_IMAGE: 'signature-image',
  DESIGN_IMAGE: 'design-image',
}

const uploadCropSpec = (
  kind: ImageUploadKind,
  frame: ImageCropFrame | null,
  title: () => string,
): ImageCropSpec => {
  const preset = IMAGE_UPLOAD_PRESETS[kind]
  return {
    frame,
    box: { width: preset.maxWidth, height: preset.maxHeight },
    accepts: preset.accepts,
    lossless: LOSSLESS_FIRST_KINDS.has(kind),
    maxBytes: preset.maxOutputBytes,
    title,
  }
}

const editorCropSpec = (
  title: () => string,
  box: ImageFrame = IMAGE_EDITOR_CROP_BOX,
): ImageCropSpec => ({
  frame: IMAGE_FREE_CROP_FRAME,
  box,
  accepts: MAIL_IMAGE_MIME_TYPES,
  lossless: false,
  title,
})

export const IMAGE_CROP_SPECS: Record<ImageCropKind, ImageCropSpec> = {
  [IMAGE_UPLOAD_KINDS.USER_AVATAR]: uploadCropSpec(
    IMAGE_UPLOAD_KINDS.USER_AVATAR,
    IMAGE_CROP_FRAMES[IMAGE_UPLOAD_KINDS.USER_AVATAR],
    () => m['app.imageCrop.photoTitle'](),
  ),
  [IMAGE_UPLOAD_KINDS.CONTACT_PHOTO]: uploadCropSpec(
    IMAGE_UPLOAD_KINDS.CONTACT_PHOTO,
    IMAGE_CROP_FRAMES[IMAGE_UPLOAD_KINDS.CONTACT_PHOTO],
    () => m['app.imageCrop.photoTitle'](),
  ),
  [IMAGE_UPLOAD_KINDS.ADDRESS_PHOTO]: uploadCropSpec(
    IMAGE_UPLOAD_KINDS.ADDRESS_PHOTO,
    IMAGE_CROP_FRAMES[IMAGE_UPLOAD_KINDS.ADDRESS_PHOTO],
    () => m['app.imageCrop.photoTitle'](),
  ),
  [IMAGE_UPLOAD_KINDS.BRAND_MARK]: uploadCropSpec(
    IMAGE_UPLOAD_KINDS.BRAND_MARK,
    IMAGE_CROP_FRAMES[IMAGE_UPLOAD_KINDS.BRAND_MARK],
    () => m['app.imageCrop.iconTitle'](),
  ),
  [IMAGE_UPLOAD_KINDS.BRAND_WORDMARK]: uploadCropSpec(
    IMAGE_UPLOAD_KINDS.BRAND_WORDMARK,
    IMAGE_CROP_FRAMES[IMAGE_UPLOAD_KINDS.BRAND_WORDMARK],
    () => m['app.imageCrop.logoTitle'](),
  ),
  [IMAGE_UPLOAD_KINDS.LOGIN_BACKGROUND]: uploadCropSpec(
    IMAGE_UPLOAD_KINDS.LOGIN_BACKGROUND,
    IMAGE_FREE_CROP_FRAME,
    () => m['app.imageCrop.backgroundTitle'](),
  ),
  [IMAGE_UPLOAD_KINDS.TEMPLATE_IMAGE]: uploadCropSpec(
    IMAGE_UPLOAD_KINDS.TEMPLATE_IMAGE,
    IMAGE_FREE_CROP_FRAME,
    () => m['app.imageCrop.imageTitle'](),
  ),
  [IMAGE_UPLOAD_KINDS.ASSISTANT]: uploadCropSpec(
    IMAGE_UPLOAD_KINDS.ASSISTANT,
    IMAGE_CROP_FRAMES[IMAGE_UPLOAD_KINDS.ASSISTANT],
    () => m['app.imageCrop.imageTitle'](),
  ),
  [EDITOR_IMAGE_KINDS.COMPOSER_IMAGE]: editorCropSpec(
    () => m['app.imageCrop.imageTitle'](),
    IMAGE_COMPOSER_CROP_BOX,
  ),
  [EDITOR_IMAGE_KINDS.SIGNATURE_IMAGE]: editorCropSpec(() => m['app.imageCrop.imageTitle']()),
  [EDITOR_IMAGE_KINDS.DESIGN_IMAGE]: {
    frame: null,
    box: IMAGE_COMPOSER_CROP_BOX,
    accepts: PHOTO_MIME_TYPES,
    lossless: false,
    title: () => m['app.imageCrop.imageTitle'](),
  },
}

export const IMAGE_CROP_ARROWS: Record<string, ImageCropPoint> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
}

export const IMAGE_CROP_ZOOM_KEYS: Record<string, number> = {
  '+': 1,
  '=': 1,
  '-': -1,
  _: -1,
}

export const IMAGE_CROP_DIALOG_CLASS: string = 'max-w-[480px]'

export const IMAGE_CROP_AREA_CLASS: string =
  'relative h-80 w-full cursor-grab touch-none select-none overflow-hidden rounded-control bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing'

export const IMAGE_CROP_CHECKER_CLASS: string =
  '[background-image:repeating-conic-gradient(rgb(0_0_0/0.06)_0_25%,transparent_0_50%)] [background-size:16px_16px] dark:[background-image:repeating-conic-gradient(rgb(255_255_255/0.06)_0_25%,transparent_0_50%)]'

export const IMAGE_CROP_LOADING_CLASS: string =
  'flex h-80 w-full items-center justify-center rounded-control bg-muted text-muted-foreground'

export const IMAGE_CROP_IMAGE_CLASS: string =
  'pointer-events-none absolute max-w-none select-none [image-rendering:auto]'

export const IMAGE_CROP_MASK_CLASS: string =
  'pointer-events-none absolute shadow-[0_0_0_9999px_rgb(0_0_0/0.55)] ring-1 ring-white/80'

export const IMAGE_CROP_ZOOM_ROW_CLASS: string = 'mt-4 flex items-center gap-2'

export const IMAGE_CROP_PROBLEM_CLASS: string = 'h-80 rounded-control bg-muted'

export const IMAGE_CROP_PROBLEM_ACTION_CLASS: string = 'flex justify-center'

export const IMAGE_CROP_SHAPE_CLASSES: Record<ImageCropShape, string> = {
  [IMAGE_CROP_SHAPES.CIRCLE]: 'rounded-full',
  [IMAGE_CROP_SHAPES.ROUNDED]: 'rounded-[22%]',
  [IMAGE_CROP_SHAPES.RECT]: 'rounded-md',
}
