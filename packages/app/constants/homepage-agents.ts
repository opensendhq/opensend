import {
  DESIGN_SYSTEM_API_KEY_ENV,
  DESIGN_SYSTEM_API_MCP_URL,
} from '@/constants/design-system-api'
import { HOMEPAGE_SEND_RECIPIENT, HOMEPAGE_SEND_SUBJECT } from '@/constants/homepage'
import {
  HOMEPAGE_CONSOLE_DOMAIN,
  HOMEPAGE_EMAIL_ROWS,
  HOMEPAGE_RECORD_ROWS,
} from '@/constants/homepage-console'
import { HOMEPAGE_AGENT_LINKS, HOMEPAGE_BUILDER_LINKS } from '@/constants/homepage-site'
import type {
  HomepageEmailRow,
  HomepageFact,
  HomepageRecordRow,
  HomepageSiteLink,
} from '@/types/interfaces/homepage'
import type {
  HomepageMcpEffects,
  HomepageMcpMoments,
  HomepageMcpScript,
} from '@/types/interfaces/homepage-agents'
import { Key, SealCheck, Sparkle, Wrench } from '@phosphor-icons/react'
import {
  DASHBOARD_CALLS,
  DASHBOARD_EMAIL_STATUSES,
  DASHBOARD_NAMESPACES,
} from '@repo/api/constants/dashboard-sets'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { BRANDS } from '@repo/ui/constants/docs'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'

export const HOMEPAGE_AGENT_ADDRESS: string = DESIGN_SYSTEM_API_MCP_URL

export const HOMEPAGE_AGENT_HEADER: string = `Authorization: Bearer $${DESIGN_SYSTEM_API_KEY_ENV}`

export const HOMEPAGE_PROMPT_AGENT_IDS: string[] = [
  'claude-code',
  'cursor',
  'github-copilot',
  'gemini-cli',
]

export const HOMEPAGE_PROMPT_AGENTS: HomepageSiteLink[] = HOMEPAGE_PROMPT_AGENT_IDS.flatMap((id) =>
  HOMEPAGE_AGENT_LINKS.filter((link) => link.id === id),
)

export const HOMEPAGE_AGENT_CLIENTS: HomepageSiteLink[] = [
  ...HOMEPAGE_AGENT_LINKS,
  ...HOMEPAGE_BUILDER_LINKS,
]

export const HOMEPAGE_PROMPT_MORE: number =
  HOMEPAGE_AGENT_CLIENTS.length - HOMEPAGE_PROMPT_AGENTS.length

export const HOMEPAGE_START_MARKS: string[] = HOMEPAGE_AGENT_CLIENTS.map(
  (link) => link.mark ?? link.id,
).filter((mark) => BRANDS[mark] !== undefined)

export const HOMEPAGE_START_SPLIT_CLASS: string =
  'group/start rounded-control flex shrink-0 items-stretch ds:shadow-[0_1px_2px_rgb(0_0_0/0.28)]'

export const HOMEPAGE_START_HALF_CLASS: string =
  'relative hover:bg-[color-mix(in_oklab,var(--primary)_90%,var(--background))] focus-visible:z-10 group-hover/start:bg-[color-mix(in_oklab,var(--primary)_90%,var(--background))] ds:shadow-[inset_0_1px_0_rgb(255_255_255/0.14)]'

export const HOMEPAGE_START_TILE_CLASS: string =
  'bg-background ring-primary transition-hover group-hover/start:ring-[color-mix(in_oklab,var(--primary)_90%,var(--background))]'

export const HOMEPAGE_START_MENU_CLASS: string =
  'max-h-[calc(100dvh-8rem)] w-[23rem] max-w-[calc(100vw-1.5rem)] overflow-y-auto'

export const HOMEPAGE_START_STAMP_CLASS: string =
  'text-muted-foreground border-b px-3.5 py-2.5 text-[11px] leading-4'

export const HOMEPAGE_START_PROMPT_CLASS: string =
  'text-foreground select-all break-words px-3.5 py-3 text-[13px] leading-[1.55]'

export const HOMEPAGE_START_ITEM_CLASS: string = 'items-center text-[13.5px] leading-5'

export const HOMEPAGE_START_ICON_CLASS: string = 'size-4 shrink-0'

export const homepageAgentPrompt = (): string =>
  m['homepage.hero.agentPrompt']({
    product: PRODUCT_NAME,
    address: HOMEPAGE_AGENT_ADDRESS,
    header: HOMEPAGE_AGENT_HEADER,
  })

export const homepageAgentTool = (namespace: string, call: string): string =>
  `${namespace}_${call}`

export const HOMEPAGE_MCP_EFFECTS: HomepageMcpEffects = {
  ARRIVE: 'arrive',
  FILTER: 'filter',
  RECORDS: 'records',
}

export const HOMEPAGE_MCP_MOMENTS: HomepageMcpMoments = {
  CALL: 1,
  RESULT: 2,
  ANSWER: 3,
  LENGTH: 6,
}

export const HOMEPAGE_MCP_STEP_MS: number = 1150

export const HOMEPAGE_MCP_CHARS_PER_SECOND: number = 62

export const HOMEPAGE_MCP_SCRIPTS: HomepageMcpScript[] = [
  {
    id: 'send',
    effect: HOMEPAGE_MCP_EFFECTS.ARRIVE,
    tool: homepageAgentTool(DASHBOARD_NAMESPACES.EMAILS, DASHBOARD_CALLS.SEND),
    detail: HOMEPAGE_SEND_RECIPIENT,
    prompt: () => m['homepage.agents.sendPrompt'](),
    answer: () => m['homepage.agents.sendAnswer'](),
  },
  {
    id: 'bounced',
    effect: HOMEPAGE_MCP_EFFECTS.FILTER,
    tool: homepageAgentTool(DASHBOARD_NAMESPACES.EMAILS, DASHBOARD_CALLS.LIST),
    detail: `status: ${DASHBOARD_EMAIL_STATUSES.BOUNCED}`,
    prompt: () => m['homepage.agents.bouncedPrompt'](),
    answer: () => m['homepage.agents.bouncedAnswer'](),
  },
  {
    id: 'domain',
    effect: HOMEPAGE_MCP_EFFECTS.RECORDS,
    tool: homepageAgentTool(DASHBOARD_NAMESPACES.DOMAINS, DASHBOARD_CALLS.CREATE),
    detail: HOMEPAGE_CONSOLE_DOMAIN,
    prompt: () => m['homepage.agents.domainPrompt'](),
    answer: () => m['homepage.agents.domainAnswer'](),
  },
]

export const HOMEPAGE_MCP_BOUNCED_ID: string = 'em_04'

export const HOMEPAGE_MCP_ROWS: HomepageEmailRow[] = HOMEPAGE_EMAIL_ROWS.slice(1, 6)

export const HOMEPAGE_MCP_BOUNCED_ROWS: HomepageEmailRow[] = HOMEPAGE_EMAIL_ROWS.filter(
  (row) => row.id === HOMEPAGE_MCP_BOUNCED_ID,
)

export const HOMEPAGE_MCP_QUEUED_ROW: HomepageEmailRow = {
  id: 'em_new',
  to: HOMEPAGE_SEND_RECIPIENT,
  subject: HOMEPAGE_SEND_SUBJECT,
  tone: TIMELINE_TONES.NEUTRAL,
  status: () => m['homepage.console.statusQueued'](),
  sent: () => m['homepage.send.now'](),
}

export const HOMEPAGE_MCP_SENT_ROW: HomepageEmailRow = {
  ...HOMEPAGE_MCP_QUEUED_ROW,
  tone: TIMELINE_TONES.SUCCESS,
  status: () => m['homepage.console.statusDelivered'](),
}

export const HOMEPAGE_MCP_RECORDS: HomepageRecordRow[] = HOMEPAGE_RECORD_ROWS.map((row) => ({
  ...row,
  tone: TIMELINE_TONES.WARNING,
  status: () => m['homepage.console.recordPending'](),
}))

export const HOMEPAGE_MCP_TABLE_CLASS: string = 'rounded-none border-0'

export const HOMEPAGE_MCP_BODY_CLASS: string = 'min-h-[17.5rem]'

export const HOMEPAGE_BAND_LINK_CLASS: string =
  'inline-flex items-center gap-1.5 rounded-md border border-[color-mix(in_oklab,var(--tone-band-ink)_28%,var(--tone-band))] bg-[color-mix(in_oklab,var(--tone-band-ink)_11%,var(--tone-band))] px-2 py-1 text-[13px] font-medium leading-5 text-current no-underline outline-none transition-hover hover:bg-[color-mix(in_oklab,var(--tone-band-ink)_22%,var(--tone-band))] focus-visible:bg-[color-mix(in_oklab,var(--tone-band-ink)_22%,var(--tone-band))]'

export const HOMEPAGE_BAND_FIELD_CLASS: string =
  'bg-card text-foreground rounded-control flex h-11 min-w-0 max-w-full items-center gap-1.5 border pl-4 pr-2 shadow-[0_1px_2px_rgb(0_0_0/0.06)]'

export const HOMEPAGE_MCP_FACTS: HomepageFact[] = [
  {
    id: 'tools',
    icon: Wrench,
    title: () => m['homepage.agents.toolsTitle'](),
    line: () => m['homepage.agents.toolsLine'](),
  },
  {
    id: 'scopes',
    icon: Key,
    title: () => m['homepage.agents.scopesTitle'](),
    line: () => m['homepage.agents.scopesLine'](),
  },
  {
    id: 'effects',
    icon: SealCheck,
    title: () => m['homepage.agents.effectsTitle'](),
    line: () => m['homepage.agents.effectsLine'](),
  },
  {
    id: 'assistant',
    icon: Sparkle,
    title: () => m['homepage.agents.ownTitle'](),
    line: () => m['homepage.agents.ownLine'](),
  },
]
