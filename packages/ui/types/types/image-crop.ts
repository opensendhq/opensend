import type { EditorImageKinds, ImageCropRequest } from '#ui/types/interfaces/image-crop'
import type { ImageHeader } from '@repo/api/types/interfaces/images'
import type { ImageUploadKind } from '@repo/api/types/types/images'

export type ImageCropSettle = (file: File | null) => void

export type ImageCropListener = (request: ImageCropRequest | null) => void

export type EditorImageKind = EditorImageKinds[keyof EditorImageKinds]

export type ImageCropKind = ImageUploadKind | EditorImageKind

export type ImagePreflightResult =
  | { ok: true; vector: false; file: File; header: ImageHeader }
  | { ok: true; vector: true; file: File; header: null }
  | { ok: false; message: string; description: string }
