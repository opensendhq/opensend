import type {
  ImageCrop,
  ImageCropFrame,
  ImageHeader,
  ImageRegion,
} from '@repo/api/types/interfaces/images'
import type { ImageMimeType } from '@repo/api/types/types/images'
import type { ImageFrame } from '@repo/api/types/interfaces/media'
import type { ImageCropKind, ImageCropSettle } from '#ui/types/types/image-crop'
import type { RefObject } from 'react'

export interface EditorImageKinds {
  COMPOSER_IMAGE: 'composer-image'
  SIGNATURE_IMAGE: 'signature-image'
  DESIGN_IMAGE: 'design-image'
}

export interface ImageCropSpec {
  frame: ImageCropFrame | null
  box: ImageFrame
  accepts: readonly ImageMimeType[]
  lossless: boolean
  title: () => string
}

export interface PickedImage {
  file: File
  header: ImageHeader
}

export interface ImageCropRequest extends PickedImage {
  kind: ImageCropKind
  returnFocus: HTMLElement | null
}

export interface PendingImageCrop {
  request: ImageCropRequest
  settle: ImageCropSettle
}

export interface CropSource extends PickedImage {
  id: number
  natural: ImageFrame
  preview: ImageBitmap
  upright: boolean
}

export interface CropBitmap {
  bitmap: ImageBitmap
  area: ImageRegion
}

export interface CropRender {
  source: CropSource
  crop: ImageCrop
  spec: ImageCropSpec
  signal?: AbortSignal
}

export interface ImageCropProblem {
  message: string
  description: string
}

export interface ImagePreflightContext {
  formats: string
  limit: string
  size: string
  megapixels: number
}

export interface ImagePickerProps {
  inputRef: RefObject<HTMLInputElement | null>
  accept: string
  onFile: (file: File | undefined) => Promise<void>
  label?: string
}
