import type { UndoHistory, UndoHistoryOptions, UndoHistoryState } from '#ui/types/interfaces/hooks'
import { UNDO_HISTORY_LIMIT, UNDO_MERGE_WINDOW_MS } from '#ui/constants/hooks'
import { useCallback, useState, type SetStateAction } from 'react'
import {
  resolve,
  fresh,
  recordedState,
  rewoundState,
  undoneState,
  redoneState,
} from '#ui/lib/undo-history'

export const useUndoHistory = <T>(
  initial: () => T,
  {
    mergeKeyOf,
    isSame,
    limit = UNDO_HISTORY_LIMIT,
    mergeWindowMs = UNDO_MERGE_WINDOW_MS,
  }: UndoHistoryOptions<T> = {},
): UndoHistory<T> => {
  const [state, setState] = useState<UndoHistoryState<T>>(() => fresh(initial(), 0))

  const set = useCallback(
    (update: SetStateAction<T>) => {
      const at = performance.now()
      setState((current) =>
        recordedState(current, update, at, { mergeKeyOf, isSame, limit, mergeWindowMs }),
      )
    },
    [isSame, limit, mergeKeyOf, mergeWindowMs],
  )

  const replace = useCallback((update: SetStateAction<T>) => {
    setState((current) => {
      const next = resolve(update, current.present)
      if (Object.is(next, current.present)) return current
      return { ...current, present: next, mergeKey: null }
    })
  }, [])

  const reset = useCallback((next: T) => {
    setState((current) => fresh(next, current.revision + 1))
  }, [])

  const rewind = (to: T): boolean => {
    if (Object.is(to, state.present)) return true
    if (!state.past.includes(to)) return false
    setState((current) => rewoundState(current, to))
    return true
  }

  const undo = useCallback(() => {
    setState((current) => undoneState(current))
  }, [])

  const redo = useCallback(() => {
    setState((current) => redoneState(current, limit))
  }, [limit])

  return {
    present: state.present,
    previous: state.past[state.past.length - 1] ?? null,
    next: state.future[0] ?? null,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
    revision: state.revision,
    set,
    replace,
    reset,
    rewind,
    undo,
    redo,
  }
}
