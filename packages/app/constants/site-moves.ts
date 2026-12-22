import { DOCS_MOVE_GUIDES } from '@/constants/docs-move-heads'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { SiteMovesRow, SiteMovesWayFace, SiteMovesWays } from '@/types/interfaces/site-moves'
import type { SiteMovesWay } from '@/types/types/site-moves'
import {
  Code,
  FileCsv,
  Globe,
  HandPalm,
  Layout,
  Lightning,
  Repeat,
  TerminalWindow,
  UsersThree,
} from '@phosphor-icons/react'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'

export const SITE_MOVES_WAYS: SiteMovesWays = {
  IMPORT: 'import',
  SCRIPT: 'script',
  FILE: 'file',
  HAND: 'hand',
  AGAIN: 'again',
  ADDRESS: 'address',
  RECORD: 'record',
  SETTING: 'setting',
  CALL: 'call',
  CALLS: 'calls',
  NONE: 'none',
}

export const SITE_MOVES_WAY_FACES: Record<SiteMovesWay, SiteMovesWayFace> = {
  [SITE_MOVES_WAYS.IMPORT]: { label: () => m['site.moves.wayImport'](), icon: Lightning },
  [SITE_MOVES_WAYS.SCRIPT]: { label: () => m['site.moves.wayScript'](), icon: TerminalWindow },
  [SITE_MOVES_WAYS.FILE]: { label: () => m['site.moves.wayFile'](), icon: FileCsv },
  [SITE_MOVES_WAYS.HAND]: { label: () => m['site.moves.wayHand']() },
  [SITE_MOVES_WAYS.AGAIN]: { label: () => m['site.moves.wayAgain']() },
  [SITE_MOVES_WAYS.ADDRESS]: { label: () => m['site.moves.wayAddress']() },
  [SITE_MOVES_WAYS.RECORD]: { label: () => m['site.moves.wayRecord']() },
  [SITE_MOVES_WAYS.SETTING]: { label: () => m['site.moves.waySetting']() },
  [SITE_MOVES_WAYS.CALL]: { label: () => m['site.moves.wayCall']() },
  [SITE_MOVES_WAYS.CALLS]: { label: () => m['site.moves.wayCalls']() },
  [SITE_MOVES_WAYS.NONE]: { label: () => m['site.moves.wayNone']() },
}

export const SITE_MOVES_ROWS: SiteMovesRow[] = [
  {
    id: 'left',
    label: () => m['site.moves.rowLeft'](),
    ways: [
      SITE_MOVES_WAYS.IMPORT,
      SITE_MOVES_WAYS.SCRIPT,
      SITE_MOVES_WAYS.SCRIPT,
      SITE_MOVES_WAYS.SCRIPT,
      SITE_MOVES_WAYS.SCRIPT,
      SITE_MOVES_WAYS.SCRIPT,
    ],
  },
  {
    id: 'topics',
    label: () => m['site.moves.rowTopics'](),
    ways: [
      SITE_MOVES_WAYS.IMPORT,
      SITE_MOVES_WAYS.SCRIPT,
      SITE_MOVES_WAYS.SCRIPT,
      SITE_MOVES_WAYS.SCRIPT,
      SITE_MOVES_WAYS.HAND,
      SITE_MOVES_WAYS.SCRIPT,
    ],
  },
  {
    id: 'people',
    label: () => m['site.moves.rowPeople'](),
    ways: [
      SITE_MOVES_WAYS.IMPORT,
      SITE_MOVES_WAYS.FILE,
      SITE_MOVES_WAYS.SCRIPT,
      SITE_MOVES_WAYS.NONE,
      SITE_MOVES_WAYS.SCRIPT,
      SITE_MOVES_WAYS.SCRIPT,
    ],
  },
  {
    id: 'templates',
    label: () => m['site.moves.rowTemplates'](),
    ways: [
      SITE_MOVES_WAYS.IMPORT,
      SITE_MOVES_WAYS.SCRIPT,
      SITE_MOVES_WAYS.SCRIPT,
      SITE_MOVES_WAYS.SCRIPT,
      SITE_MOVES_WAYS.SCRIPT,
      SITE_MOVES_WAYS.SCRIPT,
    ],
  },
  {
    id: 'automations',
    label: () => m['site.moves.rowAutomations'](),
    ways: [
      SITE_MOVES_WAYS.IMPORT,
      SITE_MOVES_WAYS.AGAIN,
      SITE_MOVES_WAYS.NONE,
      SITE_MOVES_WAYS.NONE,
      SITE_MOVES_WAYS.AGAIN,
      SITE_MOVES_WAYS.AGAIN,
    ],
  },
  {
    id: 'webhooks',
    label: () => m['site.moves.rowWebhooks'](),
    ways: [
      SITE_MOVES_WAYS.IMPORT,
      SITE_MOVES_WAYS.ADDRESS,
      SITE_MOVES_WAYS.ADDRESS,
      SITE_MOVES_WAYS.ADDRESS,
      SITE_MOVES_WAYS.ADDRESS,
      SITE_MOVES_WAYS.ADDRESS,
    ],
  },
  {
    id: 'received',
    label: () => m['site.moves.rowReceived'](),
    ways: [
      SITE_MOVES_WAYS.RECORD,
      SITE_MOVES_WAYS.RECORD,
      SITE_MOVES_WAYS.RECORD,
      SITE_MOVES_WAYS.RECORD,
      SITE_MOVES_WAYS.RECORD,
      SITE_MOVES_WAYS.NONE,
    ],
  },
  {
    id: 'code',
    label: () => m['site.moves.rowCode'](),
    ways: [
      SITE_MOVES_WAYS.SETTING,
      SITE_MOVES_WAYS.CALL,
      SITE_MOVES_WAYS.CALL,
      SITE_MOVES_WAYS.CALL,
      SITE_MOVES_WAYS.CALL,
      SITE_MOVES_WAYS.CALLS,
    ],
  },
]

export const siteMovesHead = (): string[] => [
  m['site.moves.headWhat'](),
  ...DOCS_MOVE_GUIDES.map((guide) => guide.label),
]

export const siteMovesRows = (): string[][] =>
  SITE_MOVES_ROWS.map((row) => [row.label(), ...row.ways])

export const SITE_MOVES_CARDS_CLASS: string =
  'bg-background grid gap-4 py-10 min-[480px]:grid-cols-2 lg:grid-cols-3 lg:py-12'

export const SITE_MOVES_CARD_CLASS: string =
  'group bg-card rounded-surface hover:border-gray-a8 focus-visible:border-gray-a8 relative isolate flex min-h-64 min-w-0 flex-col items-center gap-6 overflow-hidden border px-6 py-12 text-center no-underline outline-none transition-hover lg:min-h-72 lg:pt-14'

export const SITE_MOVES_CARD_TILE_CLASS: string =
  'bg-card border-tone-edge flex size-20 shrink-0 items-center justify-center rounded-xl border-2'

export const SITE_MOVES_CARD_GHOST_CLASS: string =
  'text-foreground pointer-events-none absolute -bottom-10 -right-10 -z-10 size-52 opacity-[0.045] transition-transform duration-300 motion-safe:group-hover:-translate-x-2 motion-safe:group-hover:-translate-y-2 dark:opacity-[0.07]'

export const SITE_MOVES_STEPS: HomepageFact[] = [
  {
    id: 'domain',
    icon: Globe,
    title: () => m['site.move.domainTitle'](),
    line: () => m['site.moves.stepDomainLine'](),
  },
  {
    id: 'no',
    icon: HandPalm,
    title: () => m['site.move.noTitle'](),
    line: () => m['site.move.noLine'](),
  },
  {
    id: 'call',
    icon: Code,
    title: () => m['site.move.callTitle'](),
    line: () => m['site.move.callLine'](),
  },
  {
    id: 'switch',
    icon: Repeat,
    title: () => m['site.move.switchTitle'](),
    line: () => m['site.move.switchLine'](),
  },
]

export const SITE_MOVES_FILE_FACTS: HomepageFact[] = [
  {
    id: 'no',
    icon: HandPalm,
    title: () => m['site.moves.fileNoTitle'](),
    line: () => m['site.moves.fileNoLine'](),
  },
  {
    id: 'people',
    icon: UsersThree,
    title: () => m['site.moves.filePeopleTitle'](),
    line: () => m['site.moves.filePeopleLine'](),
  },
  {
    id: 'templates',
    icon: Layout,
    title: () => m['site.moves.fileTemplatesTitle'](),
    line: () => m['site.moves.fileTemplatesLine'](),
  },
]

export const siteMovesQuestions = (): FaqEntry[] => [
  { q: m['site.moves.questionStop'](), a: m['site.moves.answerStop']() },
  { q: m['site.moves.questionFirst'](), a: m['site.moves.answerFirst']() },
  { q: m['site.moves.questionReputation'](), a: m['site.move.answerReputation']() },
  { q: m['site.moves.questionCost'](), a: m['site.moves.answerCost']() },
  { q: m['site.moves.questionWho'](), a: m['site.moves.answerWho']() },
  {
    q: m['site.moves.questionPart']({ product: PRODUCT_NAME }),
    a: m['site.moves.answerPart']({ product: PRODUCT_NAME }),
  },
]
