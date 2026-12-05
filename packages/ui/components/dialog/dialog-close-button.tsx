import { Dialog as DialogPrimitive } from 'radix-ui'
import { EscapeCloseButton } from '#ui/components/escape-close-button'

export function DialogCloseButton() {
  return (
    <DialogPrimitive.Close asChild>
      <EscapeCloseButton data-dialog-close="" />
    </DialogPrimitive.Close>
  )
}
