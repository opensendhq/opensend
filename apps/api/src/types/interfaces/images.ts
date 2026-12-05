import type { ImageContainer, ImageCropShape, ImageMimeType, ImageOutputMode } from '#api/types/types/images'
import type { ImageFrame } from '#api/types/interfaces/media'

export interface ImageHeader {
  format: ImageContainer
  width: number
  height: number
  alpha: boolean
  animated: boolean
  orientation: number
}

export interface GifScan {
  first: ImageFrame | null
  animated: boolean
}

export interface ImagePreflightProblems {
  EMPTY: 'empty'
  TOO_LARGE: 'too-large'
  HEIF: 'heif'
  WRONG_TYPE: 'wrong-type'
  UNREADABLE: 'unreadable'
  TOO_MANY_PIXELS: 'too-many-pixels'
}

export interface ImagePreflightFile {
  size: number
  type: string
  accepts: readonly ImageMimeType[]
}

export interface ImageCrop {
  x: number
  y: number
  width: number
  height: number
}

export interface ImageCropShapes {
  CIRCLE: 'circle'
  ROUNDED: 'rounded'
  RECT: 'rect'
}

export interface ImageCropFrame {
  aspect: number | null
  shape: ImageCropShape
}

export interface ImageRegion {
  left: number
  top: number
  width: number
  height: number
}

export interface ImageUploadPreset {
  accepts: readonly ImageMimeType[]
  maxWidth: number
  maxHeight: number
  maxOutputBytes: number
  output: ImageOutputMode
  crop?: boolean
}

export interface ImageUploadKinds {
  USER_AVATAR: 'user-avatar'
  CONTACT_PHOTO: 'contact-photo'
  BRAND_MARK: 'brand-mark'
  BRAND_WORDMARK: 'brand-wordmark'
  ASSISTANT: 'assistant'
  TEMPLATE_IMAGE: 'template-image'
  ADDRESS_PHOTO: 'address-photo'
  LOGIN_BACKGROUND: 'login-background'
}

export interface ImageContainers {
  WEBP: 'webp'
  PNG: 'png'
  JPEG: 'jpeg'
  GIF: 'gif'
  SVG: 'svg'
}

export interface ImageMimeTypes {
  WEBP: 'image/webp'
  PNG: 'image/png'
  JPEG: 'image/jpeg'
  GIF: 'image/gif'
  SVG: 'image/svg+xml'
}

export interface ImageMimeTypeAliases {
  JPG: 'image/jpg'
  PJPEG: 'image/pjpeg'
  X_PNG: 'image/x-png'
}

export interface ImageOutputModes {
  WEBP: 'webp'
  MAIL_SAFE: 'mail-safe'
}
