import type { ImageContainer, ImageMimeType, ImageMimeTypeAlias, ImageUploadKind } from '#api/types/types/images'
import type {
  ImageCropFrame,
  ImageCropShapes,
  ImagePreflightProblems,
  ImageUploadKinds,
  ImageUploadPreset,
  ImageContainers,
  ImageMimeTypes,
  ImageMimeTypeAliases,
  ImageOutputModes,
} from '#api/types/interfaces/images'
import type { ImageFrame } from '#api/types/interfaces/media'

export const IMAGE_CONTAINERS: ImageContainers = {
  WEBP: 'webp',
  PNG: 'png',
  JPEG: 'jpeg',
  GIF: 'gif',
  SVG: 'svg',
}

export const IMAGE_MIME_TYPES: ImageMimeTypes = {
  WEBP: 'image/webp',
  PNG: 'image/png',
  JPEG: 'image/jpeg',
  GIF: 'image/gif',
  SVG: 'image/svg+xml',
}

export const IMAGE_CONTAINER_MIME_TYPES: Record<ImageContainer, ImageMimeType> = {
  [IMAGE_CONTAINERS.WEBP]: IMAGE_MIME_TYPES.WEBP,
  [IMAGE_CONTAINERS.PNG]: IMAGE_MIME_TYPES.PNG,
  [IMAGE_CONTAINERS.JPEG]: IMAGE_MIME_TYPES.JPEG,
  [IMAGE_CONTAINERS.GIF]: IMAGE_MIME_TYPES.GIF,
  [IMAGE_CONTAINERS.SVG]: IMAGE_MIME_TYPES.SVG,
}

export const MAX_IMAGE_PIXELS: number = 100_000_000

export const IMAGE_UPLOAD_KINDS: ImageUploadKinds = {
  USER_AVATAR: 'user-avatar',
  CONTACT_PHOTO: 'contact-photo',
  BRAND_MARK: 'brand-mark',
  BRAND_WORDMARK: 'brand-wordmark',
  ASSISTANT: 'assistant',
  TEMPLATE_IMAGE: 'template-image',
  ADDRESS_PHOTO: 'address-photo',
  LOGIN_BACKGROUND: 'login-background',
}

export const LOSSLESS_FIRST_KINDS: Set<ImageUploadKind> = new Set<ImageUploadKind>([
  IMAGE_UPLOAD_KINDS.BRAND_MARK,
  IMAGE_UPLOAD_KINDS.BRAND_WORDMARK,
])

export const TOO_MANY_PIXELS: string = 'That image is too large to process.'

export const UNREADABLE: string = 'That file is not an image we can read.'

export const IMAGE_MIME_TYPE_ALIASES: ImageMimeTypeAliases = {
  JPG: 'image/jpg',
  PJPEG: 'image/pjpeg',
  X_PNG: 'image/x-png',
}

export const CANONICAL_IMAGE_MIME_TYPES: Record<ImageMimeTypeAlias, ImageMimeType> = {
  [IMAGE_MIME_TYPE_ALIASES.JPG]: IMAGE_MIME_TYPES.JPEG,
  [IMAGE_MIME_TYPE_ALIASES.PJPEG]: IMAGE_MIME_TYPES.JPEG,
  [IMAGE_MIME_TYPE_ALIASES.X_PNG]: IMAGE_MIME_TYPES.PNG,
}

export const IMAGE_MIME_TYPE_LABELS: Record<ImageMimeType, string> = {
  [IMAGE_MIME_TYPES.WEBP]: 'WebP',
  [IMAGE_MIME_TYPES.PNG]: 'PNG',
  [IMAGE_MIME_TYPES.JPEG]: 'JPEG',
  [IMAGE_MIME_TYPES.GIF]: 'GIF',
  [IMAGE_MIME_TYPES.SVG]: 'SVG',
}

export const IMAGE_FILE_EXTENSIONS: Record<ImageMimeType, string> = {
  [IMAGE_MIME_TYPES.WEBP]: 'webp',
  [IMAGE_MIME_TYPES.PNG]: 'png',
  [IMAGE_MIME_TYPES.JPEG]: 'jpg',
  [IMAGE_MIME_TYPES.GIF]: 'gif',
  [IMAGE_MIME_TYPES.SVG]: 'svg',
}

export const PHOTO_MIME_TYPES: readonly ImageMimeType[] = [
  IMAGE_MIME_TYPES.PNG,
  IMAGE_MIME_TYPES.JPEG,
  IMAGE_MIME_TYPES.WEBP,
  IMAGE_MIME_TYPES.GIF,
]

export const LOGO_MIME_TYPES: readonly ImageMimeType[] = [
  IMAGE_MIME_TYPES.SVG,
  IMAGE_MIME_TYPES.PNG,
  IMAGE_MIME_TYPES.JPEG,
  IMAGE_MIME_TYPES.WEBP,
]

export const MAIL_IMAGE_MIME_TYPES: readonly ImageMimeType[] = [
  IMAGE_MIME_TYPES.PNG,
  IMAGE_MIME_TYPES.JPEG,
  IMAGE_MIME_TYPES.WEBP,
  IMAGE_MIME_TYPES.GIF,
  IMAGE_MIME_TYPES.SVG,
]

export const IMAGE_INPUT_MAX_BYTES: number = 100 * 1024 * 1024

export const ASSISTANT_IMAGE_EDGE: number = 512

export const MAIL_IMAGE_MAX_WIDTH: number = 1200

export const MAIL_IMAGE_MAX_HEIGHT: number = 1800

export const MAIL_IMAGE_MAX_OUTPUT_BYTES: number = 400 * 1024

export const LOGIN_BACKGROUND_MAX_WIDTH: number = 2560

export const LOGIN_BACKGROUND_MAX_HEIGHT: number = 1600

export const LOGIN_BACKGROUND_MAX_OUTPUT_BYTES: number = 400 * 1024

export const IMAGE_OUTPUT_MODES: ImageOutputModes = {
  WEBP: 'webp',
  MAIL_SAFE: 'mail-safe',
}

export const IMAGE_UPLOAD_PRESETS: Record<ImageUploadKind, ImageUploadPreset> = {
  [IMAGE_UPLOAD_KINDS.USER_AVATAR]: {
    accepts: PHOTO_MIME_TYPES,
    maxWidth: 512,
    maxHeight: 512,
    maxOutputBytes: 96 * 1024,
    output: IMAGE_OUTPUT_MODES.WEBP,
  },
  [IMAGE_UPLOAD_KINDS.CONTACT_PHOTO]: {
    accepts: PHOTO_MIME_TYPES,
    maxWidth: 512,
    maxHeight: 512,
    maxOutputBytes: 96 * 1024,
    output: IMAGE_OUTPUT_MODES.WEBP,
  },
  [IMAGE_UPLOAD_KINDS.BRAND_MARK]: {
    accepts: LOGO_MIME_TYPES,
    maxWidth: 512,
    maxHeight: 512,
    maxOutputBytes: 64 * 1024,
    output: IMAGE_OUTPUT_MODES.WEBP,
  },
  [IMAGE_UPLOAD_KINDS.BRAND_WORDMARK]: {
    accepts: LOGO_MIME_TYPES,
    maxWidth: 1024,
    maxHeight: 256,
    maxOutputBytes: 64 * 1024,
    output: IMAGE_OUTPUT_MODES.WEBP,
  },
  [IMAGE_UPLOAD_KINDS.ASSISTANT]: {
    accepts: PHOTO_MIME_TYPES,
    maxWidth: ASSISTANT_IMAGE_EDGE,
    maxHeight: ASSISTANT_IMAGE_EDGE,
    maxOutputBytes: 128 * 1024,
    output: IMAGE_OUTPUT_MODES.WEBP,
  },
  [IMAGE_UPLOAD_KINDS.TEMPLATE_IMAGE]: {
    accepts: MAIL_IMAGE_MIME_TYPES,
    maxWidth: MAIL_IMAGE_MAX_WIDTH,
    maxHeight: MAIL_IMAGE_MAX_HEIGHT,
    maxOutputBytes: MAIL_IMAGE_MAX_OUTPUT_BYTES,
    output: IMAGE_OUTPUT_MODES.MAIL_SAFE,
  },
  [IMAGE_UPLOAD_KINDS.ADDRESS_PHOTO]: {
    accepts: PHOTO_MIME_TYPES,
    maxWidth: 512,
    maxHeight: 512,
    maxOutputBytes: 96 * 1024,
    output: IMAGE_OUTPUT_MODES.MAIL_SAFE,
    crop: true,
  },
  [IMAGE_UPLOAD_KINDS.LOGIN_BACKGROUND]: {
    accepts: PHOTO_MIME_TYPES,
    maxWidth: LOGIN_BACKGROUND_MAX_WIDTH,
    maxHeight: LOGIN_BACKGROUND_MAX_HEIGHT,
    maxOutputBytes: LOGIN_BACKGROUND_MAX_OUTPUT_BYTES,
    output: IMAGE_OUTPUT_MODES.WEBP,
  },
}

export const KIB: number = 1024

export const MIB: number = KIB * KIB

export const IMAGE_HEADER_BYTES: number = MIB

export const IMAGE_KEEP_ORIGINAL_MAX_BYTES: number = MIB

export const IMAGE_CROP_SHAPES: ImageCropShapes = {
  CIRCLE: 'circle',
  ROUNDED: 'rounded',
  RECT: 'rect',
}

export const SQUARE_CROP_ASPECT: number = 1

export const IMAGE_FREE_CROP_FRAME: ImageCropFrame = { aspect: null, shape: IMAGE_CROP_SHAPES.RECT }

export const IMAGE_CROP_FRAMES: Record<ImageUploadKind, ImageCropFrame | null> = {
  [IMAGE_UPLOAD_KINDS.USER_AVATAR]: { aspect: SQUARE_CROP_ASPECT, shape: IMAGE_CROP_SHAPES.CIRCLE },
  [IMAGE_UPLOAD_KINDS.CONTACT_PHOTO]: {
    aspect: SQUARE_CROP_ASPECT,
    shape: IMAGE_CROP_SHAPES.CIRCLE,
  },
  [IMAGE_UPLOAD_KINDS.ADDRESS_PHOTO]: {
    aspect: SQUARE_CROP_ASPECT,
    shape: IMAGE_CROP_SHAPES.CIRCLE,
  },
  [IMAGE_UPLOAD_KINDS.BRAND_MARK]: { aspect: SQUARE_CROP_ASPECT, shape: IMAGE_CROP_SHAPES.ROUNDED },
  [IMAGE_UPLOAD_KINDS.BRAND_WORDMARK]: { aspect: null, shape: IMAGE_CROP_SHAPES.RECT },
  [IMAGE_UPLOAD_KINDS.LOGIN_BACKGROUND]: null,
  [IMAGE_UPLOAD_KINDS.ASSISTANT]: null,
  [IMAGE_UPLOAD_KINDS.TEMPLATE_IMAGE]: null,
}

export const IMAGE_CROP_TOLERANCE: number = 0.000001

export const IMAGE_CROP_MIN_SOURCE_PX: number = 16

export const IMAGE_CROP_MAX_EDGE: number = 4096

export const IMAGE_CROP_DECODE_MAX_PIXELS: number = 32_000_000

export const IMAGE_PREVIEW_BOX: ImageFrame = { width: 2048, height: 2048 }

export const IMAGE_PREFLIGHT_PROBLEMS: ImagePreflightProblems = {
  EMPTY: 'empty',
  TOO_LARGE: 'too-large',
  HEIF: 'heif',
  WRONG_TYPE: 'wrong-type',
  UNREADABLE: 'unreadable',
  TOO_MANY_PIXELS: 'too-many-pixels',
}
