import { ROW_MENU_SCOPE_SELECTOR } from '#ui/constants/ui'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { RowContextMenuOpen } from '#ui/types/types/ui'
import { attachRowContextMenu } from '#ui/lib/row-menu-gestures'

export function useRowContextMenu(open: RowContextMenuOpen) {
  const [trigger, setTrigger] = useState<HTMLElement | null>(null)
  const openRef = useRef(open)

  useLayoutEffect(() => {
    openRef.current = open
  })

  useEffect(() => {
    const row = trigger?.closest<HTMLElement>(ROW_MENU_SCOPE_SELECTOR)
    if (!trigger || !row) return

    return attachRowContextMenu(trigger, row, openRef)
  }, [trigger])

  return setTrigger
}
