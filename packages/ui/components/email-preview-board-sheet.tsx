import { EmailBodyFrame } from '#ui/components/email-body-frame'
import {
  EMAIL_PREVIEW_BOARD_SHEET_CLASS,
  EMAIL_PREVIEW_BOARD_SHEET_CLASSES,
  EMAIL_PREVIEW_BOARD_WIDTH_CLASSES,
  EMAIL_PREVIEW_HEAD_CLASS,
  EMAIL_PREVIEW_SHEET_CLASS,
  EMAIL_PREVIEW_TEXT_CLASS,
} from '#ui/constants/mail'
import { cn } from '#ui/lib/utils'
import type { EmailPreviewBoardSheetProps } from '#ui/types/interfaces/mail'

export function EmailPreviewBoardSheet({
  device,
  scheme,
  subject,
  from,
  html,
  text,
  title,
  subjectFallback,
}: EmailPreviewBoardSheetProps) {
  return (
    <article
      aria-label={title}
      data-board-view=""
      className={cn(
        EMAIL_PREVIEW_SHEET_CLASS,
        EMAIL_PREVIEW_BOARD_SHEET_CLASS,
        EMAIL_PREVIEW_BOARD_WIDTH_CLASSES[device],
        EMAIL_PREVIEW_BOARD_SHEET_CLASSES[scheme],
      )}
    >
      <header className={EMAIL_PREVIEW_HEAD_CLASS}>
        <p
          className={cn(
            'truncate text-sm font-medium',
            subject ? 'text-foreground' : 'text-muted-foreground',
          )}
        >
          {subject || subjectFallback}
        </p>
        {from ? <p className="text-muted-foreground text-caption truncate">{from}</p> : null}
      </header>
      {html?.trim() ? (
        <EmailBodyFrame html={html} title={title} scheme={scheme} />
      ) : (
        <pre className={EMAIL_PREVIEW_TEXT_CLASS}>{text}</pre>
      )}
    </article>
  )
}
