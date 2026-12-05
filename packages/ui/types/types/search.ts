import type { LIST_NAV_KEYS, SEARCH_LIST_ACTIVE_SOURCES } from '#ui/constants/search'
import type { matchesText } from '@repo/api/text-match'

export type SearchHaystacks = Parameters<typeof matchesText>[0]

export type SearchMatchMode = NonNullable<Parameters<typeof matchesText>[2]>

export type ListNavKey = (typeof LIST_NAV_KEYS)[keyof typeof LIST_NAV_KEYS]

export type SearchListActiveSource =
  (typeof SEARCH_LIST_ACTIVE_SOURCES)[keyof typeof SEARCH_LIST_ACTIVE_SOURCES]
