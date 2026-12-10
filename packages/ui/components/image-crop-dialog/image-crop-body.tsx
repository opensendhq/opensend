import { FrameCropper } from '#ui/components/image-crop-dialog/frame-cropper'
import { ImageCropFailure } from '#ui/components/image-crop-dialog/image-crop-failure'
import { Spinner } from '#ui/components/spinner'
import { IMAGE_CROP_LOADING_CLASS } from '#ui/constants/image-crop'
import type { ImageCropBodyProps } from '#ui/types/interfaces/image-crop'
import { m } from '@repo/messages/paraglide/messages'

export function ImageCropBody({
  source,
  aspect,
  shape,
  problem,
  onCrop,
  onChooseAnother,
}: ImageCropBodyProps) {
  if (problem) return <ImageCropFailure problem={problem} onChooseAnother={onChooseAnother} />
  if (!source) {
    return (
      <div
        role="status"
        aria-label={m['app.imageCrop.loading']()}
        className={IMAGE_CROP_LOADING_CLASS}
      >
        <Spinner />
      </div>
    )
  }
  return (
    <FrameCropper key={source.id} source={source} aspect={aspect} shape={shape} onCrop={onCrop} />
  )
}
