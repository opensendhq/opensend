import { DOCS_API_PATH, DOCS_MCP_PATH, docsPagePath } from '@/constants/docs-nav'
import { DOCS_PAGE_AUTOMATIONS } from '@/constants/docs-pages-automations'
import {
  DOCS_PAGE_BROADCASTS,
  DOCS_PAGE_SENDING,
  DOCS_PAGE_TEMPLATES,
} from '@/constants/docs-pages-guides'
import type { DocsStartLink } from '@/types/interfaces/docs-start'
import {
  BracketsCurly,
  FlowArrow,
  Megaphone,
  PaperPlaneTilt,
  TextColumns,
} from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { BRAND_ICONS } from '@repo/ui/constants/brand-icons'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export const DOCS_START_LINKS: DocsStartLink[] = [
  {
    id: 'sending',
    to: docsPagePath(DOCS_PAGE_SENDING.slug),
    icon: PaperPlaneTilt,
    tone: FEATURE_TONES.BLUE,
    title: () => m['docs.start.sendTitle'](),
    line: () => m['docs.start.sendLine'](),
  },
  {
    id: 'templates',
    to: docsPagePath(DOCS_PAGE_TEMPLATES.slug),
    icon: TextColumns,
    tone: FEATURE_TONES.AMBER,
    title: () => m['docs.start.templatesTitle'](),
    line: () => m['docs.start.templatesLine'](),
  },
  {
    id: 'broadcasts',
    to: docsPagePath(DOCS_PAGE_BROADCASTS.slug),
    icon: Megaphone,
    tone: FEATURE_TONES.GREEN,
    title: () => m['docs.start.broadcastsTitle'](),
    line: () => m['docs.start.broadcastsLine'](),
  },
  {
    id: 'automations',
    to: docsPagePath(DOCS_PAGE_AUTOMATIONS.slug),
    icon: FlowArrow,
    tone: FEATURE_TONES.VIOLET,
    title: () => m['docs.start.automationsTitle'](),
    line: () => m['docs.start.automationsLine'](),
  },
  {
    id: 'api',
    to: DOCS_API_PATH,
    icon: BracketsCurly,
    tone: FEATURE_TONES.BLUE,
    title: () => m['docs.start.apiTitle'](),
    line: () => m['docs.start.apiLine'](),
  },
  {
    id: 'mcp',
    to: DOCS_MCP_PATH,
    icon: BRAND_ICONS.MCP,
    tone: FEATURE_TONES.VIOLET,
    title: () => m['docs.start.mcpTitle'](),
    line: () => m['docs.start.mcpLine'](),
  },
]

export const DOCS_START_CELL_CLASS: string =
  'bg-card hover:bg-background focus-visible:bg-background relative flex min-w-0 flex-col gap-1.5 overflow-hidden p-5 no-underline outline-none transition-hover'
