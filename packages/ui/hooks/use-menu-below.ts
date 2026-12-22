import { MENU_BELOW_MARGIN, MENU_BELOW_PADDING, MENU_SIDE_OFFSET } from '#ui/constants/ui'
import { prefersStillMotion } from '#ui/lib/motion-preference'
import type { MenuBelow } from '#ui/types/interfaces/ui'
import { type RefObject, useCallback } from 'react'

export const useMenuBelow = <Panel extends HTMLElement>(
  trigger: RefObject<HTMLElement | null>,
): MenuBelow<Panel> => {
  const ref = useCallback(
    (panel: Panel | null) => {
      if (!panel) return undefined

      const sizes = new ResizeObserver(() => {
        if (!trigger.current) return
        const { bottom } = trigger.current.getBoundingClientRect()
        const end = bottom + MENU_SIDE_OFFSET + panel.offsetHeight + MENU_BELOW_MARGIN
        const hidden = end - window.innerHeight
        if (hidden <= 0) return
        window.scrollBy({ top: hidden, behavior: prefersStillMotion() ? 'instant' : 'smooth' })
      })
      sizes.observe(panel)

      return () => sizes.disconnect()
    },
    [trigger],
  )

  return { ref, sideOffset: MENU_SIDE_OFFSET, collisionPadding: MENU_BELOW_PADDING }
}
