import { Key, UserCircle } from '@phosphor-icons/react'
import { DOCS_FIELD_PLACES, DOCS_TESTER_AUTHS } from '@/constants/docs'
import type { DocsFieldPlace, DocsTesterAuth } from '@/types/types/docs'
import { DASHBOARD_EFFECTS } from '@repo/api/constants/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'
import type { SegmentedTabItem } from '@repo/ui/types/types/ui'

export const DOCS_FIELD_PLACE_TITLES: Record<DocsFieldPlace, () => string> = {
  [DOCS_FIELD_PLACES.PATH]: () => m['docs.method.pathParameters'](),
  [DOCS_FIELD_PLACES.QUERY]: () => m['docs.method.queryParameters'](),
  [DOCS_FIELD_PLACES.BODY]: () => m['docs.method.bodyParameters'](),
}

export const DOCS_TESTER_PLACE_LABELS: Record<DocsFieldPlace, () => string> = {
  [DOCS_FIELD_PLACES.PATH]: () => m['docs.tester.path'](),
  [DOCS_FIELD_PLACES.QUERY]: () => m['docs.tester.query'](),
  [DOCS_FIELD_PLACES.BODY]: () => m['docs.tester.body'](),
}

export const DOCS_TESTER_EFFECT_NOTES: Record<string, () => string> = {
  [DASHBOARD_EFFECTS.WRITE]: () => m['docs.tester.effectWrite'](),
  [DASHBOARD_EFFECTS.SEND]: () => m['docs.tester.effectSend'](),
  [DASHBOARD_EFFECTS.DESTROY]: () => m['docs.tester.effectDestroy'](),
}

export const DOCS_TESTER_AUTH_ITEMS = (): SegmentedTabItem<DocsTesterAuth>[] => [
  { value: DOCS_TESTER_AUTHS.SESSION, label: m['docs.tester.session'](), icon: UserCircle },
  { value: DOCS_TESTER_AUTHS.KEY, label: m['docs.tester.key'](), icon: Key },
]

export const DOCS_TESTER_DIALOG_CLASS: string =
  'bg-popover text-popover-foreground shadow-overlay w-[calc(100%-1.5rem)] max-w-[68rem] overflow-hidden p-0'

export const DOCS_TESTER_FRAME_CLASS: string = 'flex h-[min(46rem,88dvh)] min-h-0 flex-col'

export const DOCS_TESTER_SECTION_CLASS: string = 'grid grid-cols-1 gap-2.5'

export const DOCS_TESTER_HINT_CLASS: string = 'text-muted-foreground text-[13px] leading-5'

export const DOCS_TESTER_BOOLEAN_TYPE: string = 'boolean'

export const DOCS_TESTER_BOOLEAN_VALUES: string[] = ['true', 'false']

export const DOCS_TESTER_ANY: string = 'any'
