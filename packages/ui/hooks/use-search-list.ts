import { isComposingKey, isListNavKey, optionKeyFor, stepActive } from '#ui/lib/search-list'
import type { SearchListActive, SearchListProps } from '#ui/types/interfaces/search'
import { useSearchListView } from '#ui/hooks/use-search-list-view'
import { SEARCH_LIST_ACTIVE_SOURCES } from '#ui/constants/search'
import type { KeyboardEvent, RefObject } from 'react'
import { useDeferredValue, useState } from 'react'

export function useSearchList<T>(
  {
    sections,
    itemKey,
    haystacks,
    onSelect,
    isDisabled,
    initialKey,
    query: controlledQuery,
    onQueryChange,
    filter = true,
  }: SearchListProps<T>,
  baseId: string,
  listRef: RefObject<HTMLDivElement | null>,
) {
  const [ownQuery, setOwnQuery] = useState('')
  const query = controlledQuery ?? ownQuery
  const shownQuery = useDeferredValue(query)
  const [active, setActive] = useState<SearchListActive>(() => ({
    key: optionKeyFor(sections, itemKey, initialKey),
    query,
    source: SEARCH_LIST_ACTIVE_SOURCES.KEYBOARD,
  }))

  const { groups, options, enabledAt, activeIndex, activeOption, activeId } = useSearchListView({
    sections,
    shownQuery,
    filter,
    haystacks,
    baseId,
    itemKey,
    isDisabled,
    active,
    listRef,
  })

  const changeQuery = (next: string) => {
    if (controlledQuery === undefined) setOwnQuery(next)
    onQueryChange?.(next)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (isComposingKey(event)) return
    if (isListNavKey(event.key)) {
      if (event.shiftKey || event.metaKey || event.ctrlKey || event.altKey) return
      event.preventDefault()
      const next = stepActive(activeIndex, options.length, event.key, enabledAt)
      const target = next === -1 ? undefined : options[next]
      if (target) {
        setActive({
          key: target.key,
          query: shownQuery,
          source: SEARCH_LIST_ACTIVE_SOURCES.KEYBOARD,
        })
      }
      return
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      if (activeOption && !activeOption.disabled) onSelect(activeOption.item)
    }
  }

  return {
    query,
    shownQuery,
    setActive,
    groups,
    activeId,
    hasOptions: options.length > 0,
    changeQuery,
    handleKeyDown,
  }
}
