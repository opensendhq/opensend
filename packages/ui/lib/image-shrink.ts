import { keepsOriginal } from '@repo/api/image-crop'
import { IMAGE_CROP_SPECS, IMAGE_CROP_WHOLE, IMAGE_UNREADABLE_COPY } from '#ui/constants/image-crop'
import { loadCropSource, releaseCropSource } from '#ui/lib/image-load'
import { renderCrop } from '#ui/lib/image-crop-render'
import { toast } from '#ui/lib/toast'
import type { PickedImage } from '#ui/types/interfaces/image-crop'
import type { ImageCropKind } from '#ui/types/types/image-crop'

export const shrinkImageUpload = async (
  picked: PickedImage,
  kind: ImageCropKind,
): Promise<File | null> => {
  const spec = IMAGE_CROP_SPECS[kind]
  const { file, header } = picked
  const natural = { width: header.width, height: header.height }
  if (keepsOriginal(IMAGE_CROP_WHOLE, natural, spec.box, file.size)) return file
  const source = await loadCropSource(picked).catch(() => null)
  if (!source) {
    const { message, description } = IMAGE_UNREADABLE_COPY()
    toast.error(message, { description })
    return null
  }
  try {
    const shrunk = await renderCrop({ source, crop: IMAGE_CROP_WHOLE, spec })
    return shrunk.size < file.size ? shrunk : file
  } catch {
    return file
  } finally {
    releaseCropSource(source)
  }
}
