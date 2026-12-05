import {
  EMAIL_PREVIEW_BOARD_ICON_CLASS,
  EMAIL_PREVIEW_BOARD_LABEL_CLASS,
  EMAIL_PREVIEW_BOARD_LABEL_WIDTH_CLASSES,
  EMAIL_PREVIEW_BOARD_MARK_CLASS,
} from '#ui/constants/mail'
import { cn } from '#ui/lib/utils'
import type { EmailPreviewBoardLabelProps } from '#ui/types/interfaces/mail'

export function EmailPreviewBoardLabel({ device, scheme, active }: EmailPreviewBoardLabelProps) {
  return (
    <p
      data-active={active || undefined}
      className={cn(
        EMAIL_PREVIEW_BOARD_LABEL_CLASS,
        EMAIL_PREVIEW_BOARD_LABEL_WIDTH_CLASSES[device.value],
      )}
    >
      <span className={EMAIL_PREVIEW_BOARD_MARK_CLASS}>
        <device.icon aria-hidden className={EMAIL_PREVIEW_BOARD_ICON_CLASS} />
        {device.label}
      </span>
      <span className={EMAIL_PREVIEW_BOARD_MARK_CLASS}>
        <scheme.icon aria-hidden className={EMAIL_PREVIEW_BOARD_ICON_CLASS} />
        {scheme.label}
      </span>
    </p>
  )
}
