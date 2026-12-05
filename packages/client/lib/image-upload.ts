import { IMAGE_CROP_SPECS } from '@repo/ui/constants/image-crop'
import { requestImageCrop } from '@repo/ui/lib/image-crop-bridge'
import { preflightImageFile } from '@repo/ui/lib/image-preflight'
import { shrinkImageUpload } from '@repo/ui/lib/image-shrink'
import { toast } from '@repo/ui/lib/toast'
import type { ImageCropKind } from '@repo/ui/types/types/image-crop'

export const readyImageUpload = async (file: File, kind: ImageCropKind): Promise<File | null> => {
  const checked = await preflightImageFile(file, kind)
  if (!checked.ok) {
    toast.error(checked.message, { description: checked.description })
    return null
  }
  if (checked.vector) return checked.file
  const picked = { file: checked.file, header: checked.header }
  return IMAGE_CROP_SPECS[kind].frame
    ? requestImageCrop(picked, kind)
    : shrinkImageUpload(picked, kind)
}
