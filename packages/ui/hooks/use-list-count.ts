import {
  listCountId,
  readListCount,
  rememberListCount,
  subscribeListCounts,
} from '#ui/lib/list-counts'
import type { ListCountKey } from '#ui/types/types/list-counts'
import { useEffect, useSyncExternalStore } from 'react'

export function useListCount(
  key: ListCountKey | null | undefined,
  current: number | undefined,
): number | undefined {
  const id = key === null || key === undefined ? null : listCountId(key)
  const remembered = useSyncExternalStore(
    subscribeListCounts,
    () => (id === null ? undefined : readListCount(id)),
    () => undefined,
  )

  useEffect(() => {
    if (id !== null && current !== undefined) rememberListCount(id, current)
  }, [id, current])

  return current ?? remembered
}
