import { DOCS_MOVE_A_MINUTE } from '@/constants/docs-moves'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type {
  SiteMoveKind,
  SiteMoveKindStates,
  SiteMoveSections,
  SiteMoveSides,
  SiteMoveStepIds,
} from '@/types/interfaces/site-move'
import type { SiteMoveKindState, SiteMoveSide } from '@/types/types/site-move'
import {
  ArrowsClockwise,
  Hourglass,
  Key,
  Newspaper,
  Package,
  PencilSimpleLine,
  Receipt,
  ShieldCheck,
  UserMinus,
} from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'
import type { TimelineTone } from '@repo/ui/types/types/shell'

export const SITE_MOVE_SECTIONS: SiteMoveSections = {
  MOVES: 'moves',
  SEND: 'send',
  DATA: 'data',
  WEBHOOKS: 'webhooks',
  DOMAIN: 'domain',
  MISSING: 'missing',
  SOURCES: 'sources',
}

export const SITE_MOVE_SIDES: SiteMoveSides = {
  BEFORE: 'before',
  AFTER: 'after',
}

export const SITE_MOVE_SIDE_ORDER: SiteMoveSide[] = [SITE_MOVE_SIDES.BEFORE, SITE_MOVE_SIDES.AFTER]

export const SITE_MOVE_STEP_IDS: SiteMoveStepIds = {
  DOMAIN: 'domain',
  SAID_NO: 'said-no',
  CALL: 'call',
  SWITCH: 'switch',
}

export const SITE_MOVE_KIND_STATES: SiteMoveKindStates = {
  MOVED: 'moved',
  NEXT: 'next',
  LATER: 'later',
}

export const SITE_MOVE_FLIP_MS: number = 5200

export const SITE_MOVE_KIND_MS: number = 1300

export const SITE_MOVE_KINDS_STILL: number = 2

export const SITE_MOVE_EVENT_COLUMNS: number = 2

export const SITE_MOVE_KINDS: SiteMoveKind[] = [
  { id: 'receipts', icon: Receipt, label: () => m['site.move.kindReceipts']() },
  { id: 'codes', icon: Key, label: () => m['site.move.kindCodes']() },
  { id: 'updates', icon: Package, label: () => m['site.move.kindUpdates']() },
  { id: 'news', icon: Newspaper, label: () => m['site.move.kindNews']() },
]

export const SITE_MOVE_KIND_LABELS: Record<SiteMoveKindState, () => string> = {
  [SITE_MOVE_KIND_STATES.MOVED]: () => m['site.move.stateMoved'](),
  [SITE_MOVE_KIND_STATES.NEXT]: () => m['site.move.stateNext'](),
  [SITE_MOVE_KIND_STATES.LATER]: () => m['site.move.stateLater'](),
}

export const SITE_MOVE_KIND_TONES: Record<SiteMoveKindState, TimelineTone> = {
  [SITE_MOVE_KIND_STATES.MOVED]: TIMELINE_TONES.SUCCESS,
  [SITE_MOVE_KIND_STATES.NEXT]: TIMELINE_TONES.INFO,
  [SITE_MOVE_KIND_STATES.LATER]: TIMELINE_TONES.NEUTRAL,
}

export const SITE_MOVE_STEP_CLASS: string = 'grid min-w-0 content-center lg:min-h-[23rem]'

export const SITE_MOVE_CARD_CLASS: string =
  'bg-card rounded-surface shadow-raised min-w-0 border p-4 sm:p-5'

export const SITE_MOVE_EVENTS_CLASS: string =
  'rounded-surface shadow-overlay text-foreground min-w-0 [&_td]:px-3 [&_th]:px-3'

export const SITE_MOVE_BRINGS: HomepageFact[] = [
  {
    id: 'drafts',
    icon: PencilSimpleLine,
    title: () => m['site.move.bringsDraftsTitle'](),
    line: () => m['site.move.bringsDraftsLine'](),
  },
  {
    id: 'again',
    icon: ArrowsClockwise,
    title: () => m['site.move.bringsAgainTitle'](),
    line: () => m['site.move.bringsAgainLine'](),
  },
  {
    id: 'left',
    icon: UserMinus,
    title: () => m['site.move.bringsLeftTitle'](),
    line: () => m['site.move.bringsLeftLine'](),
  },
  {
    id: 'pace',
    icon: Hourglass,
    title: () => m['site.move.bringsPaceTitle'](),
    line: () => m['site.move.bringsPaceLine']({ count: DOCS_MOVE_A_MINUTE }),
  },
]

export const SITE_MOVE_HOOK_FACTS: HomepageFact[] = [
  {
    id: 'signed',
    icon: ShieldCheck,
    title: () => m['site.move.hooksSignedTitle'](),
    line: () => m['site.move.hooksSignedLine'](),
  },
  {
    id: 'again',
    icon: ArrowsClockwise,
    title: () => m['site.move.hooksAgainTitle'](),
    line: () => m['site.move.hooksAgainLine'](),
  },
]
