import { type SetStateAction } from 'react'
import type { UndoHistoryState, UndoRecordOptions } from '#ui/types/interfaces/hooks'

export const resolve = <T>(update: SetStateAction<T>, current: T): T =>
  typeof update === 'function' ? (update as (value: T) => T)(current) : update

export const fresh = <T>(present: T, revision: number): UndoHistoryState<T> => ({
  past: [],
  present,
  future: [],
  mergeKey: null,
  mergedAt: 0,
  revision,
})

export const recordedState = <T>(
  current: UndoHistoryState<T>,
  update: SetStateAction<T>,
  at: number,
  { mergeKeyOf, isSame, limit, mergeWindowMs }: UndoRecordOptions<T>,
): UndoHistoryState<T> => {
  const next = resolve(update, current.present)
  if (Object.is(next, current.present) || isSame?.(current.present, next)) return current

  const key = mergeKeyOf?.(current.present, next) ?? null
  const merging =
    key !== null && key === current.mergeKey && at - current.mergedAt <= mergeWindowMs
  const anchor = current.past[current.past.length - 1]

  if (merging && anchor !== undefined && isSame?.(anchor, next)) {
    return {
      ...current,
      past: current.past.slice(0, -1),
      present: anchor,
      future: [],
      mergeKey: null,
    }
  }

  if (merging) return { ...current, present: next, future: [], mergedAt: at }

  return {
    ...current,
    past: [...current.past, current.present].slice(-limit),
    present: next,
    future: [],
    mergeKey: key,
    mergedAt: at,
  }
}

export const rewoundState = <T>(current: UndoHistoryState<T>, to: T): UndoHistoryState<T> => {
  const at = current.past.lastIndexOf(to)
  if (at === -1) return current
  return {
    past: current.past.slice(0, at),
    present: to,
    future: [],
    mergeKey: null,
    mergedAt: 0,
    revision: current.revision + 1,
  }
}

export const undoneState = <T>(current: UndoHistoryState<T>): UndoHistoryState<T> => {
  const previous = current.past[current.past.length - 1]
  if (previous === undefined) return current
  return {
    past: current.past.slice(0, -1),
    present: previous,
    future: [current.present, ...current.future],
    mergeKey: null,
    mergedAt: 0,
    revision: current.revision + 1,
  }
}

export const redoneState = <T>(current: UndoHistoryState<T>, limit: number): UndoHistoryState<T> => {
  const [next, ...rest] = current.future
  if (next === undefined) return current
  return {
    past: [...current.past, current.present].slice(-limit),
    present: next,
    future: rest,
    mergeKey: null,
    mergedAt: 0,
    revision: current.revision + 1,
  }
}
