import {
  IMAGE_CROP_FRAMES,
  IMAGE_CROP_MAX_EDGE,
  IMAGE_FREE_CROP_FRAME,
  IMAGE_PREFLIGHT_PROBLEMS,
  IMAGE_UPLOAD_KINDS,
  IMAGE_UPLOAD_PRESETS,
  LOSSLESS_FIRST_KINDS,
  MAIL_IMAGE_MIME_TYPES,
  PHOTO_MIME_TYPES,
} from '@repo/api/constants/images'
import { INLINE_IMAGE_STORED_MAX_WIDTH } from '@repo/api/constants/inline-images'
import type { ImageCrop, ImageCropFrame } from '@repo/api/types/interfaces/images'
import type { ImageFrame } from '@repo/api/types/interfaces/media'
import type { ImagePreflightProblem, ImageUploadKind } from '@repo/api/types/types/images'
import type {
  EditorImageKinds,
  ImageCropProblem,
  ImageCropSpec,
  ImagePreflightContext,
} from '#ui/types/interfaces/image-crop'
import type { ImageCropKind } from '#ui/types/types/image-crop'
import { MAX_STORED_PIXELS } from '#ui/constants/editor'
import { m } from '@repo/messages/paraglide/messages'

export const IMAGE_CROP_JPEG_QUALITY: number = 0.92

export const IMAGE_CROP_HALVING_RATIO: number = 2

export const IMAGE_BITMAP_ORIENTATION: ImageOrientation = 'from-image'

export const IMAGE_BITMAP_QUALITY: ResizeQuality = 'high'

export const IMAGE_CROP_WHOLE: ImageCrop = { x: 0, y: 0, width: 1, height: 1 }

export const PIXELS_PER_MEGAPIXEL: number = 1_000_000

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
