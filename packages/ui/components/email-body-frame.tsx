import {
  EMAIL_FRAME_CLASS,
  EMAIL_FRAME_MIN_HEIGHT,
  EMAIL_FRAME_PENDING_CLASS,
  EMAIL_FRAME_SANDBOX,
} from '#ui/constants/mail'
import { EmptySlot } from '#ui/components/empty-slot'
import { EMPTY_SLOT_SIZES } from '#ui/constants/ui'
import { useHydrated } from '#ui/hooks/use-hydrated'
import { fittedFrameHeight, lockedEmailDocument } from '#ui/lib/email-body-frame'
import type { EmailBodyFrameProps } from '#ui/types/interfaces/mail'
import { cn } from '#ui/lib/utils'
import { ShieldWarning } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import type { SyntheticEvent } from 'react'
import { useMemo, useState } from 'react'

export function EmailBodyFrame({
  html,
  title,
  scheme,
  className,
  inlineImages,
}: EmailBodyFrameProps) {
  const hydrated = useHydrated()
  const page = useMemo(
    () => (hydrated ? lockedEmailDocument(html, scheme, inlineImages) : ''),
    [html, scheme, hydrated, inlineImages],
  )
  const [height, setHeight] = useState(EMAIL_FRAME_MIN_HEIGHT)
  const [drawn, setDrawn] = useState(false)

  const fit = (event: SyntheticEvent<HTMLIFrameElement>) => {
    setHeight(fittedFrameHeight(event.currentTarget))
    setDrawn(true)
  }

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
      title={title}
      srcDoc={page}
      sandbox={EMAIL_FRAME_SANDBOX}
      referrerPolicy="no-referrer"
      onLoad={fit}
      style={{ height }}
      className={cn(EMAIL_FRAME_CLASS, scheme && !drawn && EMAIL_FRAME_PENDING_CLASS, className)}
    />
  )
}
