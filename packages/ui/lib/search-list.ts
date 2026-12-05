import {
  IME_PROCESS_KEY_CODE,
  LIST_NAV_KEY_SET,
  LIST_NAV_KEYS,
  SEARCH_NO_HIT,
  SEARCH_STRONG_RANK_LIMIT,
} from '#ui/constants/search'
import type { SearchHitRank, SearchListGroup, SearchListSection } from '#ui/types/interfaces/search'
import { textMatchModeFor, textMatchRank, textWords } from '@repo/api/text-match'
import type { ListNavKey, SearchHaystacks, SearchMatchMode } from '#ui/types/types/search'
import type { KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent } from 'react'

export const isSearching = (query: string): boolean => textWords(query).length > 0

export const isListNavKey = (key: string): key is ListNavKey => LIST_NAV_KEY_SET.has(key)

export const isComposingKey = (event: ReactKeyboardEvent): boolean =>
  event.nativeEvent.isComposing || event.keyCode === IME_PROCESS_KEY_CODE

const rankedHit = (rank: number, field: number, span = 0): SearchHitRank => {
  const strong = rank <= SEARCH_STRONG_RANK_LIMIT
  return { tier: strong ? 0 : 1, field, rank, span: strong ? 0 : span }
}

export const compareHits = (a: SearchHitRank, b: SearchHitRank): number =>
  a.tier - b.tier || a.field - b.field || a.rank - b.rank || a.span - b.span

export const hitRank = (
  values: SearchHaystacks,
  query: string,
  mode: SearchMatchMode,
): SearchHitRank => {
  const overall = textMatchRank(values, query, mode)
  if (overall === Number.POSITIVE_INFINITY) return SEARCH_NO_HIT
  let best = rankedHit(overall, values.length)
  values.forEach((value, field) => {
    if (!value) return
    const rank = textMatchRank([value], query, mode)
    if (rank === Number.POSITIVE_INFINITY) return
    const hit = rankedHit(rank, field, value.length)
    if (compareHits(hit, best) < 0) best = hit
  })
  return best
}

export const rankSections = <T>(
  sections: readonly SearchListSection<T>[],
  query: string,
  haystacks: (item: T) => SearchHaystacks,
): SearchListSection<T>[] => {
  if (!isSearching(query)) return sections.filter((section) => section.items.length > 0)
  const mode = textMatchModeFor(
    sections.flatMap((section) => section.items.map(haystacks)),
    query,
  )
  return sections
    .map((section, order) => {
      const hits = section.items
        .map((item, index) => ({ item, index, hit: hitRank(haystacks(item), query, mode) }))
        .filter((entry) => entry.hit.rank !== Number.POSITIVE_INFINITY)
        .sort((a, b) => compareHits(a.hit, b.hit) || a.index - b.index)
      return {
        section,
        order,
        best: hits[0]?.hit ?? SEARCH_NO_HIT,
        items: hits.map((entry) => entry.item),
      }
    })
    .filter((entry) => entry.items.length > 0)
    .sort((a, b) => compareHits(a.best, b.best) || a.order - b.order)
    .map((entry) => ({ ...entry.section, items: entry.items }))
}

export const groupSections = <T>(
  sections: readonly SearchListSection<T>[],
  baseId: string,
  itemKey: (item: T) => string,
  isDisabled?: (item: T) => boolean,
): SearchListGroup<T>[] => {
  let position = 0
  return sections.map((section, sectionIndex) => ({
    key: section.key,
    heading: section.heading,
    headingId: `${baseId}-heading-${sectionIndex}`,
    options: section.items.map((item) => {
      const id = `${baseId}-option-${position}`
      position += 1
      return {
        id,
        key: `${section.key}:${itemKey(item)}`,
        item,
        disabled: isDisabled?.(item) ?? false,
      }
    }),
  }))
}

export const optionKeyFor = <T>(
  sections: readonly SearchListSection<T>[],
  itemKey: (item: T) => string,
  wanted: string | undefined,
): string | null => {
  if (wanted === undefined) return null
  for (const section of sections) {
    if (section.items.some((item) => itemKey(item) === wanted)) return `${section.key}:${wanted}`
  }
  return null
}

export const stepActive = (
  current: number,
  count: number,
  key: ListNavKey,
  enabled: (index: number) => boolean,
): number => {
  if (count <= 0) return -1
  const backwards = key === LIST_NAV_KEYS.PREVIOUS || key === LIST_NAV_KEYS.LAST
  const start =
    key === LIST_NAV_KEYS.FIRST
      ? 0
      : key === LIST_NAV_KEYS.LAST
        ? count - 1
        : key === LIST_NAV_KEYS.NEXT
          ? current < 0
            ? 0
            : current + 1
          : current < 0
            ? count - 1
            : current - 1
  for (let step = 0; step < count; step += 1) {
    const index = (((backwards ? start - step : start + step) % count) + count) % count
    if (enabled(index)) return index
  }
  return -1
}

export const firstEnabled = (count: number, enabled: (index: number) => boolean): number =>
  stepActive(-1, count, LIST_NAV_KEYS.NEXT, enabled)

export const opensElsewhere = (event: MouseEvent | ReactMouseEvent): boolean =>
  event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0

export const keepOptionVisible = (list: HTMLElement, option: HTMLElement, first: boolean) => {
  if (first) {
    list.scrollTop = 0
    return
  }
  const top = option.offsetTop
  const bottom = top + option.offsetHeight
  if (top < list.scrollTop) list.scrollTop = top
  else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight
}
