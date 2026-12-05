import { DOCS_SEARCH_KINDS } from '@/constants/docs'
import type { DocsSearchHint } from '@/types/interfaces/docs'
import type { DocsSearchKind } from '@/types/types/docs'
import {
  FileText,
  Hash,
  type Icon,
  Key,
  Stack,
  WarningCircle,
  WebhooksLogo,
} from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'

export const DOCS_SEARCH_ICONS: Record<DocsSearchKind, Icon> = {
  [DOCS_SEARCH_KINDS.PAGE]: FileText,
  [DOCS_SEARCH_KINDS.SECTION]: Hash,
  [DOCS_SEARCH_KINDS.RESOURCE]: Stack,
  [DOCS_SEARCH_KINDS.METHOD]: Stack,
  [DOCS_SEARCH_KINDS.ERROR]: WarningCircle,
  [DOCS_SEARCH_KINDS.EVENT]: WebhooksLogo,
  [DOCS_SEARCH_KINDS.SCOPE]: Key,
}

export const DOCS_SEARCH_HINTS: DocsSearchHint[] = [
  { id: 'move', keys: ['arrowup', 'arrowdown'], label: () => m['docs.search.move']() },
  { id: 'open', keys: ['enter'], label: () => m['docs.search.go']() },
  { id: 'close', keys: ['escape'], label: () => m['docs.search.close']() },
]

export const DOCS_SEARCH_DIALOG_CLASS: string =
  'bg-popover text-popover-foreground shadow-overlay top-[12%] flex max-h-[min(38rem,76dvh)] translate-y-0 flex-col overflow-hidden p-0 sm:max-w-[640px]'

export const DOCS_SEARCH_OPTION_CLASS: string = 'h-auto min-h-11 items-start rounded-md px-2 py-2'
