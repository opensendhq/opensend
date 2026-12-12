import type {
  ImageFitChanges,
  ImageFitRefusal,
  ImageFitted,
} from '#ui/types/interfaces/image-fit'
import type { ImagePreflightResult } from '#ui/types/types/image-crop'

export type ImageFitChange = ImageFitChanges[keyof ImageFitChanges]

export type ImageFitResult = ImageFitted | ImageFitRefusal

export type ImagePreflightPassed = Extract<ImagePreflightResult, { ok: true }>
