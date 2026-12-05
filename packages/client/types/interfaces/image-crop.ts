import type { ImageCropKind } from '@repo/ui/types/types/image-crop'
import type { ImagePickUpload } from '#client/types/types/image-crop'
import type { RefObject } from 'react'

export interface UseImagePickOptions {
  kind: ImageCropKind
  upload: ImagePickUpload
  fileRef?: RefObject<HTMLInputElement | null>
}
