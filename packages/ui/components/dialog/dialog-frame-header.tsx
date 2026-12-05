import { Dialog as DialogPrimitive } from 'radix-ui'
import type { DialogFrameHeaderProps } from '#ui/types/interfaces/ui'
import { DialogCloseButton } from '#ui/components/dialog/dialog-close-button'
import { cn } from '#ui/lib/utils'

export function DialogFrameHeader({ hideClose, frameTitle, frameHeading }: DialogFrameHeaderProps) {
  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-between gap-2 px-2 pb-1.5 pt-1',
        frameHeading ? 'ds:px-5 ds:pb-0 ds:pt-4' : 'ds:absolute ds:right-3 ds:top-3 ds:z-10 ds:p-0',
      )}
    >
      {frameHeading ? (
        <DialogPrimitive.Title className="text-muted-foreground ds:text-foreground min-w-0 text-support font-medium [overflow-wrap:anywhere] ds:text-base ds:font-semibold">
          {frameHeading}
        </DialogPrimitive.Title>
      ) : frameTitle ? (
        <span className="text-muted-foreground ds:hidden min-w-0 pl-1 text-xs font-medium [overflow-wrap:anywhere]">
          {frameTitle}
        </span>
      ) : null}
      {!hideClose && (
        <div className="ml-auto shrink-0">
          <DialogCloseButton />
        </div>
      )}
    </div>
  )
}
