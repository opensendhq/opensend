import type { UseSearchListViewOptions } from '#ui/types/interfaces/search'
import { firstEnabled, groupSections, rankSections } from '#ui/lib/search-list'
import { useSearchListScroll } from '#ui/hooks/use-search-list-scroll'
import { SEARCH_LIST_ACTIVE_SOURCES } from '#ui/constants/search'
import { useMemo } from 'react'

export function useSearchListView<T>({
  sections,
  shownQuery,
  filter,
  haystacks,
  baseId,
  itemKey,
  isDisabled,
  active,
  listRef,
}: UseSearchListViewOptions<T>) {
  const groups = useMemo(
    () =>
      groupSections(
        filter
          ? rankSections(sections, shownQuery, haystacks)
          : sections.filter((s) => s.items.length > 0),
        baseId,
        itemKey,
        isDisabled,
      ),
    [sections, shownQuery, filter, haystacks, baseId, itemKey, isDisabled],
  )
  const options = useMemo(() => groups.flatMap((group) => group.options), [groups])

  const enabledAt = (index: number) => options[index]?.disabled === false
  const firstIndex = firstEnabled(options.length, enabledAt)
  const chosenIndex =
    active.query === shownQuery ? options.findIndex((option) => option.key === active.key) : -1
  const activeIndex = chosenIndex !== -1 && enabledAt(chosenIndex) ? chosenIndex : firstIndex
  const activeOption = activeIndex === -1 ? undefined : options[activeIndex]
  const activeId = activeOption?.id
  const followsKeyboard = active.source === SEARCH_LIST_ACTIVE_SOURCES.KEYBOARD
  const activeIsFirst = activeIndex === firstIndex

  useSearchListScroll({ listRef, shownQuery, activeId, followsKeyboard, activeIsFirst })

  return { groups, options, enabledAt, activeIndex, activeOption, activeId }
}
