import { EmptySlot } from '#ui/components/empty-slot'
import { EMPTY_SLOT_SIZES } from '#ui/constants/ui'
import { EnvelopeSimple } from '@phosphor-icons/react'
import { ScrollFade } from '#ui/components/scroll-fade'
import { EmailBodyFrame } from '#ui/components/email-body-frame'
import {
  EMAIL_PREVIEW_CLASS,
  EMAIL_PREVIEW_DEVICES,
  EMAIL_PREVIEW_HEAD_CLASS,
  EMAIL_PREVIEW_SHEET_CLASS,
  EMAIL_PREVIEW_TEXT_CLASS,
  EMAIL_PREVIEW_WIDTH_CLASSES,
} from '#ui/constants/mail'
import { cn } from '#ui/lib/utils'
import type { EmailPreviewProps } from '#ui/types/interfaces/mail'

export function EmailPreview({
  subject,
  from,
  html,
  text,
  device = EMAIL_PREVIEW_DEVICES.DESKTOP,
  title,
  subjectFallback,
  emptyLabel,
  className,
}: EmailPreviewProps) {
  return (
    <ScrollFade
      data-device={device}
      reached={title}
      className={cn(EMAIL_PREVIEW_CLASS, className)}
    >
      <article
        aria-label={title}
        className={cn(EMAIL_PREVIEW_SHEET_CLASS, EMAIL_PREVIEW_WIDTH_CLASSES[device])}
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
          <EmailBodyFrame html={html} title={title} />
        ) : text?.trim() ? (
          <pre className={EMAIL_PREVIEW_TEXT_CLASS}>{text}</pre>
        ) : (
          <EmptySlot size={EMPTY_SLOT_SIZES.COMPACT} icon={EnvelopeSimple} title={emptyLabel} />
        )}
      </article>
    </ScrollFade>
  )
}
