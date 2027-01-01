import {
  EMAIL_FRAME_CLASS,
  EMAIL_FRAME_MIN_HEIGHT,
  EMAIL_FRAME_PENDING_CLASS,
  EMAIL_FRAME_SANDBOX,
} from '#ui/constants/mail'
import { EmptySlot } from '#ui/components/empty-slot'
import { EMPTY_SLOT_SIZES } from '#ui/constants/ui'
import { useHydrated } from '#ui/hooks/use-hydrated'
import { lockedEmailDocument } from '#ui/lib/email-body-frame'
import { useEmailFrameHeight } from '#ui/hooks/use-email-frame-height'
import type { EmailBodyFrameProps } from '#ui/types/interfaces/mail'
import { cn } from '#ui/lib/utils'
import { ShieldWarning } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { useMemo } from 'react'

export function EmailBodyFrame({
  html,
  title,
  scheme,
  minHeight = EMAIL_FRAME_MIN_HEIGHT,
  className,
  inlineImages,
  ownImages,
}: EmailBodyFrameProps) {
  const hydrated = useHydrated()
  const page = useMemo(
    () => (hydrated ? lockedEmailDocument(html, scheme, inlineImages, ownImages) : ''),
    [html, scheme, hydrated, inlineImages, ownImages],
  )
  const { ref, height, drawn, onLoad } = useEmailFrameHeight(minHeight)

  if (hydrated && !page) {
    return (
      <EmptySlot
        size={EMPTY_SLOT_SIZES.COMPACT}
        icon={ShieldWarning}
        title={m['common.mail.unsafeTitle']()}
        description={m['common.mail.unsafeDescription']()}
        className={className}
      />
    )
  }

  return (
    <iframe
      ref={ref}
      title={title}
      srcDoc={page}
      sandbox={EMAIL_FRAME_SANDBOX}
      referrerPolicy="no-referrer"
      onLoad={onLoad}
      style={{ height }}
      className={cn(EMAIL_FRAME_CLASS, scheme && !drawn && EMAIL_FRAME_PENDING_CLASS, className)}
    />
  )
}
