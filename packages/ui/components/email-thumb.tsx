import { EmailBodyFrame } from '#ui/components/email-body-frame'
import {
  EMAIL_THUMB_BARS,
  EMAIL_THUMB_FRAME_CLASS,
  EMAIL_THUMB_LAYOUTS,
  EMAIL_THUMB_SHEET_CLASS,
} from '#ui/constants/email-thumb'
import { EMAIL_FRAME_SCHEMES } from '#ui/constants/mail'
import { cn } from '#ui/lib/utils'
import type { EmailThumbProps } from '#ui/types/interfaces/email-thumb'

export function EmailThumb({
  layout = EMAIL_THUMB_LAYOUTS.START,
  html,
  title,
  className,
}: EmailThumbProps) {
  if (html) {
    return (
      <div aria-hidden inert className={cn(EMAIL_THUMB_SHEET_CLASS, className)}>
        <EmailBodyFrame
          html={html}
          title={title ?? ''}
          scheme={EMAIL_FRAME_SCHEMES.LIGHT}
          className={EMAIL_THUMB_FRAME_CLASS}
        />
      </div>
    )
  }

  return (
    <div
      aria-hidden
      className={cn(
        'shadow-overlay grid w-full grid-cols-2 content-start self-stretch rounded-t-lg bg-white px-5 pt-5',
        className,
      )}
    >
      {EMAIL_THUMB_BARS[layout].map((bar) => (
        <span key={bar.id} className={bar.className} />
      ))}
    </div>
  )
}
