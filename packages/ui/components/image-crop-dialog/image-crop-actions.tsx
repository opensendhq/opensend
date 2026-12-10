import { Button } from '#ui/components/button'
import { SubmitButton } from '#ui/components/submit-button'
import type { ImageCropActionsProps } from '#ui/types/interfaces/image-crop'
import { m } from '@repo/messages/paraglide/messages'

export function ImageCropActions({ saving, ready, onCancel }: ImageCropActionsProps) {
  return (
    <>
      <Button type="button" variant="ghost" onClick={onCancel}>
        {m['common.actions.cancel']()}
      </Button>
      <SubmitButton defaultAction disabled={!ready || saving} isLoading={saving}>
        {m['common.actions.save']()}
      </SubmitButton>
    </>
  )
}
