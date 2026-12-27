import {
  AppWindow,
  BookOpenText,
  ChatCircleText,
  Cpu,
  HandPalm,
  Layout,
  Scan,
  Wrench,
} from '@phosphor-icons/react'
import type { DashboardDocsMethodSummary } from '@repo/api/types/interfaces/dashboard-docs'
import type { HomepageAgentStep, HomepageFact } from '@/types/interfaces/homepage'
import type { HomepageAiBlockIds } from '@/types/interfaces/homepage-ai'
import type { HomepageAiBlockId } from '@/types/types/homepage-ai'
import { DOCS_RESOURCES } from '@/constants/docs-resources.generated'
import { HOMEPAGE_AGENT_DOMAIN } from '@/constants/homepage'
import { m } from '@repo/messages/paraglide/messages'

const HOMEPAGE_AI_METHODS: DashboardDocsMethodSummary[] = DOCS_RESOURCES.flatMap(
  (resource) => resource.methods,
)

const toolOf = (name: string): string =>
  HOMEPAGE_AI_METHODS.find((method) => method.name === name)?.tool ?? ''

export const HOMEPAGE_AI_TOOLS: number = HOMEPAGE_AI_METHODS.filter((method) => method.tool).length

export const HOMEPAGE_AI_CREATE_TOOL: string = toolOf('templates.create')

export const HOMEPAGE_AI_STEPS: HomepageAgentStep[] = [
  {
    id: 'templates',
    tool: toolOf('templates.list'),
    detail: () => m['homepage.ai.stepTemplates'](),
  },
  {
    id: 'domain',
    tool: toolOf('domains.list'),
    detail: () => m['homepage.ai.stepDomain']({ domain: HOMEPAGE_AGENT_DOMAIN }),
  },
]

export const HOMEPAGE_AI_LAST_STEP: number = HOMEPAGE_AI_STEPS.length + 1

export const HOMEPAGE_AI_BLOCK_IDS: HomepageAiBlockIds = {
  BRAND: 'brand',
  HEADING: 'heading',
  TEXT: 'text',
  BUTTON: 'button',
  FOOT: 'foot',
}

export const HOMEPAGE_AI_BLOCKS: HomepageAiBlockId[] = [
  HOMEPAGE_AI_BLOCK_IDS.BRAND,
  HOMEPAGE_AI_BLOCK_IDS.HEADING,
  HOMEPAGE_AI_BLOCK_IDS.TEXT,
  HOMEPAGE_AI_BLOCK_IDS.BUTTON,
  HOMEPAGE_AI_BLOCK_IDS.FOOT,
]

export const HOMEPAGE_AI_BLOCK_STAGGER_MS: number = 140

export const HOMEPAGE_AI_VARIABLE: string = '{{firstName}}'

export const HOMEPAGE_AI_BLOCK_CLASS: string =
  'transition-[opacity,translate] duration-500 data-[shown=false]:translate-y-1.5 data-[shown=false]:opacity-0'

export const HOMEPAGE_AI_GHOST_CLASS: string =
  'absolute inset-0 rounded-[3px] transition-opacity duration-300 data-[shown=true]:opacity-0'

export const HOMEPAGE_AI_FACTS: HomepageFact[] = [
  {
    id: 'build',
    icon: Layout,
    title: () => m['homepage.ai.buildTitle'](),
    line: () => m['homepage.ai.buildLine'](),
  },
  {
    id: 'ask',
    icon: ChatCircleText,
    title: () => m['homepage.ai.askTitle'](),
    line: () => m['homepage.ai.askLine'](),
  },
  {
    id: 'page',
    icon: Scan,
    title: () => m['homepage.ai.pageTitle'](),
    line: () => m['homepage.ai.pageLine'](),
  },
  {
    id: 'confirm',
    icon: HandPalm,
    title: () => m['homepage.ai.confirmTitle'](),
    line: () => m['homepage.ai.confirmLine'](),
  },
]

export const HOMEPAGE_AI_PLACES: HomepageFact[] = [
  {
    id: 'console',
    icon: AppWindow,
    title: () => m['homepage.ai.consoleTitle'](),
    line: () => m['homepage.ai.consoleLine'](),
  },
  {
    id: 'tools',
    icon: Wrench,
    title: () => m['homepage.ai.toolsTitle'](),
    line: () => m['homepage.ai.toolsLine']({ count: HOMEPAGE_AI_TOOLS }),
  },
  {
    id: 'docs',
    icon: BookOpenText,
    title: () => m['homepage.ai.docsTitle'](),
    line: () => m['homepage.ai.docsLine'](),
  },
  {
    id: 'model',
    icon: Cpu,
    title: () => m['homepage.ai.modelTitle'](),
    line: () => m['homepage.ai.modelLine'](),
  },
]
