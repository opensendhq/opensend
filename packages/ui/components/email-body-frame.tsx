import {
  EMAIL_FRAME_CLASS,
  EMAIL_FRAME_MIN_HEIGHT,
  EMAIL_FRAME_PENDING_CLASS,
  EMAIL_FRAME_SANDBOX,
} from '#ui/constants/mail'
import { useHydrated } from '#ui/hooks/use-hydrated'
import { fittedFrameHeight, lockedEmailDocument } from '#ui/lib/email-body-frame'
import type { EmailBodyFrameProps } from '#ui/types/interfaces/mail'
import { cn } from '#ui/lib/utils'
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
