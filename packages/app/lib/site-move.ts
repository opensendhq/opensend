import { DOCS_BLOCK_KINDS, DOCS_KEY_ENV } from '@/constants/docs'
import { DOCS_MOVE_A_MINUTE, DOCS_MOVE_READ_ON, docsMoveRun } from '@/constants/docs-moves'
import { DOCS_MOVES } from '@/constants/docs-moves.generated'
import { docsPagePath } from '@/constants/docs-nav'
import {
  SITE_MOVE_EVENT_COLUMNS,
  SITE_MOVE_KIND_STATES,
  SITE_MOVE_SECTIONS,
  SITE_MOVE_SIDES,
  SITE_MOVE_STEP_IDS,
} from '@/constants/site-move'
import { docsSectionBlocks } from '@/lib/docs-sections'
import { markdownPathOf } from '@/lib/markdown'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { SiteStep } from '@/types/interfaces/site'
import type { SiteMove } from '@/types/interfaces/site-move'
import type { DocsBlock, DocsBlockKind } from '@/types/types/docs'
import type { SiteMoveKindState, SiteMoveSide } from '@/types/types/site-move'
import { ArrowsLeftRight, Code, Globe, HandPalm, Repeat, ShieldCheck } from '@phosphor-icons/react'
import { PRODUCT_NAME, PRODUCT_SITE_URL } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'

export const siteMoveKindState = (index: number, moved: number): SiteMoveKindState => {
  if (index < moved) return SITE_MOVE_KIND_STATES.MOVED
  return index === moved ? SITE_MOVE_KIND_STATES.NEXT : SITE_MOVE_KIND_STATES.LATER
}

export const siteMoveBlocks = (move: SiteMove, section: string, kind: DocsBlockKind): DocsBlock[] =>
  docsSectionBlocks(move.page, section, kind)

export const siteMoveEvents = (move: SiteMove): DocsBlock[] =>
  siteMoveBlocks(move, SITE_MOVE_SECTIONS.WEBHOOKS, DOCS_BLOCK_KINDS.TABLE).map((block) =>
    block.kind === DOCS_BLOCK_KINDS.TABLE
      ? {
          ...block,
          head: block.head.slice(0, SITE_MOVE_EVENT_COLUMNS),
          rows: block.rows.map((row) => row.slice(0, SITE_MOVE_EVENT_COLUMNS)),
        }
      : block,
  )

export const siteMoveGuide = (move: SiteMove, section?: string): string =>
  section ? `${docsPagePath(move.head.slug)}#${section}` : docsPagePath(move.head.slug)

export const siteMoveSample = (move: SiteMove, side: SiteMoveSide): string =>
  (DOCS_MOVES[side === SITE_MOVE_SIDES.BEFORE ? move.before : move.after] ?? '').trimEnd()

export const siteMoveTerminal = (move: SiteMove): string =>
  [
    ...docsSectionBlocks(move.page, SITE_MOVE_SECTIONS.DATA, DOCS_BLOCK_KINDS.CODE)
      .slice(0, 1)
      .flatMap((block) => (block.kind === DOCS_BLOCK_KINDS.CODE ? [block.code] : [])),
    docsMoveRun(...move.scripts).code,
  ].join('\n\n')

export const siteMoveFacts = (move: SiteMove): HomepageFact[] => [
  ...move.facts,
  {
    id: 'side',
    icon: ArrowsLeftRight,
    title: () => m['site.move.factSideTitle'](),
    line: () => m['site.move.factSideLine'](),
  },
  {
    id: 'read',
    icon: ShieldCheck,
    title: () => m['site.move.factReadTitle'](),
    line: () => m['site.move.factReadLine']({ provider: move.head.label }),
  },
]

export const siteMoveSteps = (move: SiteMove): SiteStep[] => [
  {
    id: SITE_MOVE_STEP_IDS.DOMAIN,
    icon: Globe,
    title: () => m['site.move.domainTitle'](),
    line: () => m['site.move.domainLine']({ provider: move.head.label }),
  },
  {
    id: SITE_MOVE_STEP_IDS.SAID_NO,
    icon: HandPalm,
    title: () => m['site.move.noTitle'](),
    line: () => m['site.move.noLine'](),
  },
  {
    id: SITE_MOVE_STEP_IDS.CALL,
    icon: Code,
    title: () => m['site.move.callTitle'](),
    line: () => m['site.move.callLine'](),
  },
  {
    id: SITE_MOVE_STEP_IDS.SWITCH,
    icon: Repeat,
    title: () => m['site.move.switchTitle'](),
    line: () => m['site.move.switchLine'](),
  },
]

export const siteMovePromptSteps = (provider: string, guide: string): string[] => [
  m['site.move.promptRead']({ guide: `${PRODUCT_SITE_URL}${markdownPathOf(guide)}` }),
  m['site.move.promptList']({ provider }),
  m['site.move.promptChange'](),
  m['site.move.promptKey']({ name: DOCS_KEY_ENV }),
  m['site.move.promptTell'](),
]

export const siteMovePromptText = (lead: string, steps: string[]): string =>
  [lead, '', ...steps.map((step, index) => `${index + 1}. ${step}`)].join('\n')

export const siteMoveQuestions = (move: SiteMove): FaqEntry[] => [
  {
    q: m['site.move.questionOnce'](),
    a: m['site.move.answerOnce']({ provider: move.head.label }),
  },
  ...move.questions(),
  { q: m['site.move.questionReputation'](), a: m['site.move.answerReputation']() },
  {
    q: m['site.move.questionLong'](),
    a: m['site.move.answerLong']({ count: DOCS_MOVE_A_MINUTE }),
  },
  {
    q: m['site.move.questionPart']({ product: PRODUCT_NAME, provider: move.head.label }),
    a: m['site.move.answerPart']({
      product: PRODUCT_NAME,
      provider: move.head.label,
      date: DOCS_MOVE_READ_ON,
    }),
  },
]
