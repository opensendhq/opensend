import type { SearchHaystacks, SearchListActiveSource } from '#ui/types/types/search'
import type { Dispatch, KeyboardEvent, ReactNode, RefObject, SetStateAction } from 'react'

export interface SearchListSection<T> {
  key: string
  heading?: string
  items: readonly T[]
}

export interface SearchListOption<T> {
  id: string
  key: string
  item: T
  disabled: boolean
}

export interface SearchListGroup<T> {
  key: string
  heading?: string
  headingId: string
  options: SearchListOption<T>[]
}

export interface SearchHitRank {
  tier: number
  field: number
  rank: number
  span: number
}

export interface SearchListActive {
  key: string | null
  query: string
  source: SearchListActiveSource
}

export interface SearchListProps<T> {
  sections: readonly SearchListSection<T>[]
  itemKey: (item: T) => string
  haystacks: (item: T) => SearchHaystacks
  renderItem: (item: T) => ReactNode
  onSelect: (item: T) => void
  isDisabled?: (item: T) => boolean
  hrefFor?: (item: T) => string
  initialKey?: string
  placeholder: string
  ariaLabel?: string
  emptyLabel: ReactNode
  query?: string
  onQueryChange?: (query: string) => void
  filter?: boolean
  autoFocus?: boolean
  className?: string
  listClassName?: string
  optionClassName?: string
  fieldClassName?: string
  fieldWrapClassName?: string
}

export interface UseSearchListViewOptions<T> {
  sections: readonly SearchListSection<T>[]
  shownQuery: string
  filter: boolean
  haystacks: (item: T) => SearchHaystacks
  baseId: string
  itemKey: (item: T) => string
  isDisabled?: (item: T) => boolean
  active: SearchListActive
  listRef: RefObject<HTMLDivElement | null>
}

export interface UseSearchListScrollOptions {
  listRef: RefObject<HTMLDivElement | null>
  shownQuery: string
  activeId: string | undefined
  followsKeyboard: boolean
  activeIsFirst: boolean
}

export interface SearchListFieldProps {
  query: string
  changeQuery: (next: string) => void
  hasOptions: boolean
  listId: string
  activeId: string | undefined
  handleKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void
  label: string
  placeholder: string
  autoFocus: boolean
  className?: string
  wrapClassName?: string
}

export interface SearchListGroupsProps<T> {
  groups: SearchListGroup<T>[]
  activeId: string | undefined
  shownQuery: string
  setActive: Dispatch<SetStateAction<SearchListActive>>
  hrefFor?: (item: T) => string
  onSelect: (item: T) => void
  renderItem: (item: T) => ReactNode
  optionClassName?: string
}

export interface SearchListOptionRowProps<T> extends Omit<SearchListGroupsProps<T>, 'groups'> {
  option: SearchListOption<T>
}

export interface ListNavKeys {
  NEXT: 'ArrowDown'
  PREVIOUS: 'ArrowUp'
  FIRST: 'Home'
  LAST: 'End'
}

export interface SearchListActiveSources {
  KEYBOARD: 'keyboard'
  POINTER: 'pointer'
}
