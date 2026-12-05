import { HOMEPAGE_TEMPLATE_BASE } from '@/constants/homepage'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { SiteStep } from '@/types/interfaces/site'
import type {
  SiteTemplatesPublished,
  SiteTemplatesSteps,
  SiteTemplatesVersion,
} from '@/types/interfaces/site-templates'
import {
  ArrowBendDownRight,
  ArrowCounterClockwise,
  BracketsAngle,
  CheckCircle,
  Columns,
  Flask,
  LinkSimple,
  ListNumbers,
  NotePencil,
  PaintBrush,
  PaperPlaneTilt,
  RocketLaunch,
  ShieldCheck,
  Stack,
  Swap,
  TextAa,
} from '@phosphor-icons/react'
import { DASHBOARD_TEMPLATE_VERSIONS_MAX } from '@repo/api/constants/dashboard'
import {
  DASHBOARD_DESIGN_DEPTH_MAX,
  DASHBOARD_DESIGN_FONTS_MAX,
  DASHBOARD_DESIGN_KINDS,
  DASHBOARD_DESIGN_NODES_MAX,
  DASHBOARD_DESIGN_OPERATIONS_MAX,
} from '@repo/api/constants/dashboard-design'
import { valuesOf } from '@repo/api/constants/sets'
import { m } from '@repo/messages/paraglide/messages'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'

export const SITE_TEMPLATES_STEP_IDS: SiteTemplatesSteps = {
  DRAFT: 'draft',
  TEST: 'test',
  PUBLISH: 'publish',
  SEND: 'send',
}

export const SITE_TEMPLATES_VARIABLE: string = '{{NAME}}'

export const SITE_TEMPLATES_NAME: string = 'Order shipped'

export const SITE_TEMPLATES_KINDS: number = valuesOf(DASHBOARD_DESIGN_KINDS).length

export const SITE_TEMPLATES_DRAG_FORMAT: string = 'text/plain'

export const SITE_TEMPLATES_DEFAULTS: Record<string, string> = { NAME: 'there' }

export const SITE_TEMPLATES_VERSIONS: SiteTemplatesVersion[] = [
  { version: 4, published: '27 Nov 2026, 09:30', live: true },
  { version: 3, published: '21 Nov 2026, 14:12', live: false },
  { version: 2, published: '9 Nov 2026, 16:40', live: false },
  { version: 1, published: '2 Nov 2026, 10:05', live: false },
]

export const SITE_TEMPLATES_LIVE_VERSION: number = 4

export const SITE_TEMPLATES_PICKED_VERSION: number = 3

export const SITE_TEMPLATES_PICKED_SUBJECT: string = 'Your order has shipped'

export const SITE_TEMPLATES_PICKED_HTML: string = [
  '<p>Hi {{NAME}},</p>',
  '<p>Order {{ORDER}} has shipped. It should reach you in a few days.</p>',
].join('\n')

export const SITE_TEMPLATES_PUBLISHED: SiteTemplatesPublished = {
  html: HOMEPAGE_TEMPLATE_BASE,
  defaults: SITE_TEMPLATES_DEFAULTS,
  version: SITE_TEMPLATES_LIVE_VERSION,
}

export const SITE_TEMPLATES_LIMITS: HomepageFact[] = [
  {
    id: 'kinds',
    icon: Stack,
    title: () => m['site.templates.limitKindsTitle']({ count: SITE_TEMPLATES_KINDS }),
    line: () => m['site.templates.limitKindsLine'](),
  },
  {
    id: 'blocks',
    icon: Columns,
    title: () => m['site.templates.limitBlocksTitle']({ count: DASHBOARD_DESIGN_NODES_MAX }),
    line: () => m['site.templates.limitBlocksLine']({ depth: DASHBOARD_DESIGN_DEPTH_MAX }),
  },
  {
    id: 'versions',
    icon: ListNumbers,
    title: () =>
      m['site.templates.limitVersionsTitle']({ count: DASHBOARD_TEMPLATE_VERSIONS_MAX }),
    line: () => m['site.templates.limitVersionsLine'](),
  },
  {
    id: 'changes',
    icon: NotePencil,
    title: () =>
      m['site.templates.limitChangesTitle']({ count: DASHBOARD_DESIGN_OPERATIONS_MAX }),
    line: () => m['site.templates.limitChangesLine'](),
  },
]

export const SITE_TEMPLATES_BLOCK_FACTS: HomepageFact[] = [
  {
    id: 'rows',
    icon: Columns,
    title: () => m['site.templates.rowsTitle'](),
    line: () => m['site.templates.rowsLine'](),
  },
  {
    id: 'styles',
    icon: PaintBrush,
    title: () => m['site.templates.stylesTitle'](),
    line: () => m['site.templates.stylesLine'](),
  },
  {
    id: 'fonts',
    icon: TextAa,
    title: () => m['site.templates.fontsTitle'](),
    line: () => m['site.templates.fontsLine']({ count: DASHBOARD_DESIGN_FONTS_MAX }),
  },
  {
    id: 'switch',
    icon: Swap,
    title: () => m['site.templates.switchTitle'](),
    line: () => m['site.templates.switchLine'](),
  },
]

export const SITE_TEMPLATES_STEPS: SiteStep[] = [
  {
    id: SITE_TEMPLATES_STEP_IDS.DRAFT,
    icon: NotePencil,
    title: () => m['site.templates.stepDraftTitle'](),
    line: () => m['site.templates.stepDraftLine'](),
  },
  {
    id: SITE_TEMPLATES_STEP_IDS.TEST,
    icon: Flask,
    title: () => m['site.templates.stepTestTitle'](),
    line: () => m['site.templates.stepTestLine'](),
  },
  {
    id: SITE_TEMPLATES_STEP_IDS.PUBLISH,
    icon: RocketLaunch,
    title: () => m['site.templates.stepPublishTitle'](),
    line: () => m['site.templates.stepPublishLine'](),
  },
  {
    id: SITE_TEMPLATES_STEP_IDS.SEND,
    icon: PaperPlaneTilt,
    title: () => m['site.templates.stepSendTitle'](),
    line: () => m['site.templates.stepSendLine'](),
  },
]

export const SITE_TEMPLATES_VERSION_FACTS: HomepageFact[] = [
  {
    id: 'numbered',
    icon: ListNumbers,
    title: () => m['site.templates.numberedTitle'](),
    line: () => m['site.templates.numberedLine'](),
  },
  {
    id: 'live',
    icon: CheckCircle,
    title: () => m['site.templates.liveTitle'](),
    line: () => m['site.templates.liveLine'](),
  },
  {
    id: 'whole',
    icon: Stack,
    title: () => m['site.templates.wholeTitle'](),
    line: () => m['site.templates.wholeLine'](),
  },
  {
    id: 'restore',
    icon: ArrowCounterClockwise,
    title: () => m['site.templates.restoreTitle'](),
    line: () => m['site.templates.restoreLine'](),
  },
]

export const SITE_TEMPLATES_RULES: HomepageFact[] = [
  {
    id: 'checked',
    icon: ShieldCheck,
    title: () => m['site.templates.checkedTitle'](),
    line: () => m['site.templates.checkedLine'](),
  },
  {
    id: 'escaped',
    icon: BracketsAngle,
    title: () => m['site.templates.escapedTitle'](),
    line: () => m['site.templates.escapedLine'](),
  },
  {
    id: 'links',
    icon: LinkSimple,
    title: () => m['site.templates.linksTitle'](),
    line: () => m['site.templates.linksLine'](),
  },
  {
    id: 'fallback',
    icon: ArrowBendDownRight,
    title: () => m['site.templates.fallbackTitle'](),
    line: () => m['site.templates.fallbackLine'](),
  },
]

export const SITE_TEMPLATES_QUESTIONS = (): FaqEntry[] => [
  { q: m['site.templates.editQ'](), a: m['site.templates.editA']() },
  { q: m['site.templates.missingQ'](), a: m['site.templates.missingA']() },
  { q: m['site.templates.senderQ'](), a: m['site.templates.senderA']() },
  {
    q: m['site.templates.backQ'](),
    a: m['site.templates.backA']({ count: DASHBOARD_TEMPLATE_VERSIONS_MAX }),
  },
  { q: m['site.templates.htmlQ'](), a: m['site.templates.htmlA']() },
  { q: m['site.templates.agentQ'](), a: m['site.templates.agentA']() },
]
