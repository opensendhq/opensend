import { nothingHasFocus } from '@repo/ui/lib/nothing-has-focus'
import { threadUnderFocus } from '@/lib/dashboard-threads'
import type { DashboardThreadItem, DashboardThreadPicker } from '@/types/interfaces/dashboard-threads'
import type { DashboardThreadMenu } from '@/types/types/dashboard-threads'
import type { RowSelection } from '@repo/ui/types/interfaces/hooks'
import { useRef, useState } from 'react'

export function useDashboardThreadPicker(
  threads: readonly DashboardThreadItem[],
  selection: RowSelection,
): DashboardThreadPicker {
  const [menu, setMenu] = useState<DashboardThreadMenu | null>(null)
  const from = useRef<HTMLElement | null>(null)
  const alone = useRef(false)

  return {
    menu,
    setMenu: (next) => {
      setMenu(next)
      if (next !== null) {
        from.current = null
        return
      }
      if (!alone.current) return
      alone.current = false
      selection.clear()
    },
    pick: (next) => {
      const focused = threadUnderFocus(threads)
      if (selection.count === 0 && !focused) return false
      from.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
      if (selection.count === 0 && focused) {
        alone.current = true
        selection.toggle(focused.id)
      }
      setMenu(next)
      return true
    },
    goBack: (event) => {
      if (!from.current) return
      event.preventDefault()
      if (nothingHasFocus()) from.current.focus()
    },
  }
}
