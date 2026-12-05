import type { UndoShortcutsOptions } from '#ui/types/interfaces/hooks'
import { reachesUndoScope, undoDirectionOf } from '#ui/lib/undo-keys'
import { UNDO_DIRECTIONS } from '#ui/constants/hooks'
import { useEffect, useRef } from 'react'

export const useUndoShortcuts = ({
  scope,
  enabled = true,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
}: UndoShortcutsOptions) => {
  const handlers = useRef({ canUndo, canRedo, onUndo, onRedo })

  useEffect(() => {
    handlers.current = { canUndo, canRedo, onUndo, onRedo }
  }, [canUndo, canRedo, onUndo, onRedo])

  useEffect(() => {
    if (!enabled) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing) return
      const direction = undoDirectionOf(event)
      const root = scope.current
      if (!direction || !root || !reachesUndoScope(event, root)) return
      const current = handlers.current
      const undoing = direction === UNDO_DIRECTIONS.UNDO
      if (undoing ? !current.canUndo : !current.canRedo) return
      event.preventDefault()
      event.stopImmediatePropagation()
      if (undoing) current.onUndo()
      else current.onRedo()
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [enabled, scope])
}
