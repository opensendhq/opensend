import { SCRUB_PX_PER_STEP, SCRUB_THRESHOLD_PX } from '#ui/constants/hooks'
import { nudgeStep } from '#ui/lib/css-values'
import { useRef } from 'react'
import type { PointerEvent } from 'react'
import type { ScrubDrag, ScrubHandlers, UseScrubOptions } from '#ui/types/interfaces/hooks'

export function useScrub({ start, onScrub, onTap, step = 1 }: UseScrubOptions): ScrubHandlers {
  const drag = useRef<ScrubDrag | null>(null)

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return
    drag.current = { originX: event.clientX, origin: start(), moved: false }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const current = drag.current
    if (!current) return
    const distance = event.clientX - current.originX
    if (!current.moved && Math.abs(distance) < SCRUB_THRESHOLD_PX) return
    current.moved = true
    const steps = Math.round(distance / SCRUB_PX_PER_STEP)
    onScrub(current.origin + steps * step * nudgeStep(event))
  }

  const finish = (event: PointerEvent<HTMLElement>) => {
    const current = drag.current
    drag.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    if (current && !current.moved && event.type === 'pointerup') onTap?.()
  }

  return { onPointerDown, onPointerMove, onPointerUp: finish, onPointerCancel: finish }
}
