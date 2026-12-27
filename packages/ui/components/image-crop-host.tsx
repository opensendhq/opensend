import { settleImageCrop, subscribeToImageCrop } from '#ui/lib/image-crop-bridge'
import { IMAGE_CROP_FAILED_COPY } from '#ui/constants/image-crop'
import { imageCropDialogPart } from '#ui/lib/image-crop-late'
import type { LatePart } from '#ui/types/types/lib'
import { useEffect, useState } from 'react'
import { toast } from '#ui/lib/toast'

export function ImageCropHost() {
  const [CropDialog, setCropDialog] = useState<LatePart | null>(null)

  useEffect(
    () =>
      subscribeToImageCrop((request) => {
        if (!request) return
        void imageCropDialogPart().then((part) => {
          if (part) {
            setCropDialog(() => part)
            return
          }
          const { message, description } = IMAGE_CROP_FAILED_COPY()
          settleImageCrop(request, null)
          toast.error(message, { description })
        })
      }),
    [],
  )

  return CropDialog ? <CropDialog /> : null
}
