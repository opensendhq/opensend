import { useCallback, useSyncExternalStore } from 'react'
import { groupOf } from '#ui/lib/panel-group-width'

export function usePanelGroupWidth(panelId: string | null) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const group = groupOf(panelId)
      if (!group) return () => {}
      const observer = new ResizeObserver(onChange)
      observer.observe(group)
      return () => observer.disconnect()
    },
    [panelId],
  )

  return useSyncExternalStore(
    subscribe,
    () => groupOf(panelId)?.clientWidth ?? 0,
    () => 0,
  )
}
