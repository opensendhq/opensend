import { partQuietly, quietly } from '#ui/lib/lazy-chunk'
import type { LateLoad, LatePart } from '#ui/types/types/lib'

const loadImageCropDialog: LateLoad = () =>
  import('#ui/components/image-crop-dialog').then((module) => ({
    default: module.ImageCropDialog,
  }))

export const preloadImageCropDialog = (): void => quietly(loadImageCropDialog)

export const imageCropDialogPart = (): Promise<LatePart | undefined> =>
  partQuietly(loadImageCropDialog)
