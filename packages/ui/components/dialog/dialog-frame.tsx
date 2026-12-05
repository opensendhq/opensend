import { DIALOG_ZERO_PADDING_PATTERN, FRAME_RADIUS } from '#ui/constants/ui'
import { ScrollFade } from '#ui/components/scroll-fade'
import type { DialogFrameProps } from '#ui/types/interfaces/ui'
import { DialogDepthContext } from '#ui/components/dialog/dialog-depth-context'
import { DialogInsetContext } from '#ui/components/dialog/dialog-inset-context'
import { DialogActionSlotContext } from '#ui/components/dialog/dialog-action-slot-context'
import { DialogFrameHeader } from '#ui/components/dialog/dialog-frame-header'
import { cn } from '#ui/lib/utils'

export function DialogFrame({
  onFormSubmit,
  submitForm,
  hideClose,
  frameTitle,
  frameHeading,
  frameActions,
  panel,
  depth,
  actionSlot,
  setActionSlot,
  children,
}: DialogFrameProps) {
  const Frame = onFormSubmit ? 'form' : 'div'

  return (
    <Frame
      noValidate={onFormSubmit ? true : undefined}
      onSubmit={submitForm}
      className={cn(
        'bg-dialogFrame ds:bg-popover ds:shadow-overlay ds:relative flex min-h-0 w-full grow flex-col overflow-hidden border p-1.5 shadow-lg ds:p-0',
        FRAME_RADIUS,
      )}
    >
      {(!hideClose || frameTitle || frameHeading) && (
        <DialogFrameHeader hideClose={hideClose} frameTitle={frameTitle} frameHeading={frameHeading} />
      )}
      <ScrollFade
        className={cn(
          'bg-panelLight dark:bg-panelDark ds:rounded-none ds:bg-transparent flex w-full grow flex-col rounded-xl',

          'p-6',
          panel,
        )}
      >
        <DialogDepthContext.Provider value={depth + 1}>
          <DialogInsetContext.Provider value={DIALOG_ZERO_PADDING_PATTERN.test(panel) ? 0 : 1.5}>
            <DialogActionSlotContext.Provider value={actionSlot}>
              {children}
            </DialogActionSlotContext.Provider>
          </DialogInsetContext.Provider>
        </DialogDepthContext.Provider>
      </ScrollFade>

      <div
        ref={setActionSlot}
        className="ds:bg-gray-a2 flex shrink-0 flex-wrap items-center justify-end gap-1.5 px-2 pb-1 pt-2 empty:hidden ds:gap-2 ds:border-t ds:px-5 ds:py-3"
      >
        {frameActions}
      </div>
    </Frame>
  )
}
