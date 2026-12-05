import type { UseSearchListScrollOptions } from '#ui/types/interfaces/search'
import { keepOptionVisible } from '#ui/lib/search-list'
import { useEffect } from 'react'

export function useSearchListScroll({
  listRef,
  shownQuery,
  activeId,
  followsKeyboard,
  activeIsFirst,
}: UseSearchListScrollOptions) {
  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = 0
  }, [shownQuery])

  useEffect(() => {
    if (!followsKeyboard || !activeId || !listRef.current) return
    const element = document.getElementById(activeId)
    if (element) keepOptionVisible(listRef.current, element, activeIsFirst)
  }, [activeId, followsKeyboard, activeIsFirst])
}
