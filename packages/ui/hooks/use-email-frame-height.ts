import type { EmailFrameHeight } from '#ui/types/interfaces/mail'
import { EMAIL_FRAME_MIN_HEIGHT } from '#ui/constants/mail'
import { fittedFrameHeight } from '#ui/lib/email-body-frame'
import { useCallback, useRef, useState } from 'react'
import type { SyntheticEvent } from 'react'

export function useEmailFrameHeight(least: number): EmailFrameHeight {
  const [height, setHeight] = useState(EMAIL_FRAME_MIN_HEIGHT)
  const [drawn, setDrawn] = useState(false)
  const width = useRef<number | null>(null)

  const fit = useCallback(
    (frame: HTMLIFrameElement) => {
      width.current = frame.clientWidth
      setHeight(fittedFrameHeight(frame, least))
    },
    [least],
  )

  const onLoad = useCallback(
    (event: SyntheticEvent<HTMLIFrameElement>) => {
      fit(event.currentTarget)
      setDrawn(true)
    },
    [fit],
  )

  const ref = useCallback(
    (frame: HTMLIFrameElement | null) => {
      if (!frame) return undefined
      const sizes = new ResizeObserver(() => {
        if (width.current !== null && width.current !== frame.clientWidth) fit(frame)
      })
      sizes.observe(frame)
      return () => sizes.disconnect()
    },
    [fit],
  )

  return { ref, height, drawn, onLoad }
}
