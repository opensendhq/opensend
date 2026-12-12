import type { ImageCropFrame, ImageHeader } from '@repo/api/types/interfaces/images'
import type {
  ImageCropShape,
  ImageMimeType,
  ImageUploadKind,
} from '@repo/api/types/types/images'
import type { ImageFrame } from '@repo/api/types/interfaces/media'
import type {
  ImageCropFocus,
  ImageCropKind,
  ImageCropPan,
  ImageCropPinch,
  ImageCropReport,
  ImageCropSettle,
} from '#ui/types/types/image-crop'
import type { CSSProperties, RefObject } from 'react'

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
  maxBytes?: number
  title: () => string
}

export interface ImageCrop {
  x: number
  y: number
  width: number
  height: number
}

export interface ImageCropLens {
  window: ImageFrame
  scale: number
}

export interface ImageCropView {
  centerX: number
  centerY: number
  zoom: number
}

export interface ImageCropPoint {
  x: number
  y: number
}

export interface ImageRegion {
  left: number
  top: number
  width: number
  height: number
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

export interface CropSourceState {
  source: CropSource | null
  failed: boolean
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

export interface ImageCropBodyProps {
  source: CropSource | null
  aspect: number
  shape: ImageCropShape
  problem: ImageCropProblem | null
  onCrop: ImageCropReport
  onChooseAnother: () => void
}

export interface ImageCropFailureProps {
  problem: ImageCropProblem
  onChooseAnother: () => void
}

export interface CropPreviewProps {
  bitmap: ImageBitmap
  style: CSSProperties
}

export interface FrameCropperProps {
  source: CropSource
  aspect: number
  shape: ImageCropShape
  onCrop: ImageCropReport
}

export interface CropZoomProps {
  zoom: number
  max: number
  onZoom: (zoom: number) => void
}

export interface ImageCropActionsProps {
  saving: boolean
  ready: boolean
  onCancel: () => void
}

export interface CropPinch {
  distance: number
  middle: ImageCropPoint
  view: ImageCropView
}

export interface UseFrameCropOptions {
  source: CropSource
  aspect: number
  onCrop: ImageCropReport
}

export interface UseCropPointersOptions {
  viewRef: RefObject<ImageCropView>
  pan: ImageCropPan
  pinch: ImageCropPinch
  focusOf: ImageCropFocus
}

export interface PictureFieldProps {
  kind: ImageUploadKind
  id: string
  name: string
  src?: string | null
  square?: boolean
  busy?: boolean
  disabled?: boolean
  chooseLabel: string
  changeLabel: string
  removeLabel: string
  onPicked: (file: File) => void
  onRemove?: () => void
  className?: string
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
  onFile?: (file: File | undefined) => Promise<void>
  onFiles?: (files: File[]) => Promise<void>
  label?: string
}
