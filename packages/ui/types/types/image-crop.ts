import type {
  EditorImageKinds,
  ImageCrop,
  ImageCropPoint,
  ImageCropRequest,
  ImageCropView,
} from '#ui/types/interfaces/image-crop'
import type { ImageHeader } from '@repo/api/types/interfaces/images'
import type { ImageUploadKind } from '@repo/api/types/types/images'
import type { PointerEvent } from 'react'

export type ImageCropSettle = (file: File | null) => void

export type ImageCropListener = (request: ImageCropRequest | null) => void

export type ImageCropReport = (crop: ImageCrop) => void

export type ImageCropPan = (delta: ImageCropPoint) => void

export type ImageCropPinch = (
  ratio: number,
  focus: ImageCropPoint,
  base: ImageCropView,
  shift: ImageCropPoint,
) => void

export type ImageCropFocus = (clientX: number, clientY: number) => ImageCropPoint

export type ImageCropWheel = (event: WheelEvent) => void

export type CropPointerEvent = PointerEvent<HTMLDivElement>

export type EditorImageKind = EditorImageKinds[keyof EditorImageKinds]

export type ImageCropKind = ImageUploadKind | EditorImageKind

export type ImagePreflightResult =
  | { ok: true; vector: false; file: File; header: ImageHeader }
  | { ok: true; vector: true; file: File; header: null }
  | { ok: false; message: string; description: string }
