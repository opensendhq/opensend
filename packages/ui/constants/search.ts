import type {
  SearchHitRank,
  ListNavKeys,
  SearchListActiveSources,
} from '#ui/types/interfaces/search'
import { valuesOf } from '@repo/api/constants/sets'

export const LIST_NAV_KEYS: ListNavKeys = {
  NEXT: 'ArrowDown',
  PREVIOUS: 'ArrowUp',
  FIRST: 'Home',
  LAST: 'End',
}

export const LIST_NAV_KEY_SET: ReadonlySet<string> = new Set(valuesOf(LIST_NAV_KEYS))

export const SEARCH_LIST_ACTIVE_SOURCES: SearchListActiveSources = {
  KEYBOARD: 'keyboard',
  POINTER: 'pointer',
}

export const IME_PROCESS_KEY_CODE: number = 229

export const SEARCH_STRONG_RANK_LIMIT: number = 2

export const SEARCH_NO_HIT: SearchHitRank = {
  tier: 1,
  field: Number.POSITIVE_INFINITY,
  rank: Number.POSITIVE_INFINITY,
  span: 0,
}

export const MENU_ITEM_ROLE_SELECTOR: string = '[role^="menuitem"]:not([data-disabled])'

export const MENU_ROLE_SELECTOR: string = '[role="menu"]'

export const SEARCH_LIST_INPUT_WRAP_CLASS: string = 'p-2'

export const SEARCH_LIST_LISTBOX_CLASS: string = 'max-h-72 overflow-y-auto overflow-x-hidden px-1.5 pb-1.5'

export const SEARCH_LIST_HEADING_CLASS: string = 'text-muted-foreground px-2 pb-1 pt-2 text-xs font-medium'

export const SEARCH_LIST_OPTION_CLASS: string =
  'relative flex cursor-pointer select-none items-center gap-2 rounded-lg px-2 py-1.5 text-support outline-none transition-hover data-[active=true]:bg-[var(--accent-wash)]/55 data-[active=true]:text-accent-foreground data-[disabled=true]:cursor-default data-[disabled=true]:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0'

export const SEARCH_LIST_EMPTY_CLASS: string = 'text-muted-foreground text-support'
