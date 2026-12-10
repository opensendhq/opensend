import { Button } from '#ui/components/button'
import { EmptySlot } from '#ui/components/empty-slot'
import {
  IMAGE_CROP_PROBLEM_ACTION_CLASS,
  IMAGE_CROP_PROBLEM_CLASS,
} from '#ui/constants/image-crop'
import { EMPTY_SLOT_SIZES, TONE_VALUES } from '#ui/constants/ui'
import type { ImageCropFailureProps } from '#ui/types/interfaces/image-crop'
import { m } from '@repo/messages/paraglide/messages'

export function ImageCropFailure({ problem, onChooseAnother }: ImageCropFailureProps) {
  return (
    <div role="alert">
      <EmptySlot
        tone={TONE_VALUES.ERROR}
        size={EMPTY_SLOT_SIZES.COMPACT}
        title={problem.message}
        description={problem.description}
        className={IMAGE_CROP_PROBLEM_CLASS}
      >
        <div className={IMAGE_CROP_PROBLEM_ACTION_CLASS}>
          <Button type="button" variant="outline" onClick={onChooseAnother}>
            {m['app.imageCrop.chooseAnother']()}
          </Button>
        </div>
      </EmptySlot>
    </div>
  )
}
