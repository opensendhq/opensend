import type { ImageFrame } from '@repo/api/types/interfaces/media'
import type { ImageFitChange } from '#ui/types/types/image-fit'

export interface ImageFitChanges {
  SVG: 'svg'
  SMALLER: 'smaller'
}

export interface ImageFitNote {
  kind: ImageFitChange
  frame: ImageFrame
  size: number
}

export interface ImageFitted {
  ok: true
  file: File
  change: ImageFitNote | null
}

export interface ImageFitRefusal {
  ok: false
  message: string
  description: string
}

export interface ImageSvgRoot {
  tag: string
  index: number
}

export interface ImageAnimatedFrame {
  rgba: Uint8ClampedArray
  delay: number
}
