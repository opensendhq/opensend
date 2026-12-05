import type { ImageCropProblem } from '@repo/ui/types/interfaces/image-crop'
import { m } from '@repo/messages/paraglide/messages'

export const IMAGE_PICK_FAILED_COPY: () => ImageCropProblem = () => ({
  message: m['app.imageUpload.failed'](),
  description: m['app.imageUpload.failedDescription'](),
})
