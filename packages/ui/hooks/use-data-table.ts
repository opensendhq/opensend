import { DATA_TABLE_GHOST_KEYS } from '#ui/constants/ui'
import { LIST_SKELETON_MAX_ROWS } from '#ui/constants/list-counts'
import type { DataTableProps } from '#ui/types/interfaces/ui'
import { useListCount } from '#ui/hooks/use-list-count'
import { useDragScroll } from '#ui/hooks/use-drag-scroll'
import { useScrollEdges } from '#ui/hooks/use-scroll-edges'
import { expectedRows } from '#ui/lib/pagination'
import { useCallback } from 'react'

export function useDataTable<T>({
  items,
  isLoading,
  isError,
  pagination,
  loading,
  selection,
  countKey,
}: DataTableProps<T>) {
  const { ref: dragRef, dragging } = useDragScroll<HTMLDivElement>()
  const { ref: edgesRef, left, right: clipped } = useScrollEdges()
  const scrollerRef = useCallback(
    (node: HTMLDivElement | null) => {
      dragRef.current = node
      edgesRef(node)
    },
    [dragRef, edgesRef],
  )
  const shown = items?.length ?? 0
  const unanswered = items === undefined && !isError
  const failed = Boolean(isError) && shown === 0
  const busy = Boolean(isLoading) || Boolean(pagination?.isCorrecting) || unanswered
  const loadedTotal = busy || items === undefined ? undefined : (pagination?.total ?? shown)
  const known = useListCount(countKey, loadedTotal)
  const expected = expectedRows(
    known,
    pagination?.pageSize ?? LIST_SKELETON_MAX_ROWS,
    pagination?.offset ?? 0,
  )
  const knownEmpty =
    busy && !pagination?.isCorrecting && shown === 0 && !failed && expected === 0
  const waiting = busy && !knownEmpty
  const firstLoad = waiting && shown === 0
  const showingSlot = !waiting && shown === 0
  const picking = (selection?.count ?? 0) > 0

  const ghostRows = DATA_TABLE_GHOST_KEYS.slice(
    0,
    Math.min(Math.max(shown || expected || loading?.count || 3, 1), DATA_TABLE_GHOST_KEYS.length),
  )

  return {
    scrollerRef,
    clipped,
    scrolls: left || clipped,
    dragging,
    failed,
    waiting,
    firstLoad,
    showingSlot,
    picking,
    ghostRows,
  }
}
